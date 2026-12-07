---
# Competition guide — see templates/competition.md and docs/content-model.md.
# DRAFT: authored by the author-wheat-batch5 subagent on 2026-12-07 from live
# source inspection. Status stays draft until the lead's mechanical post-APPROVE
# flip (status/editorial_status -> published, reviewer fields filled, solutions
# -> published, overlay row, guide-card count) per docs/editorial-workflow.md;
# validateLevel2Readiness runs whenever status != draft and requires a named
# independent reviewer, so "in-review" with null reviewers would fail the gates.
# This draft ships WITHOUT overlay row, inventory flip or guide-card count
# change, per the batch-5 ticket.
schema_version: 1
id: competition-global-wheat-detection
meta_kaggle_id: '19989'
slug: global-wheat-detection
status: published
title: "Global Wheat Detection: IoU-sweep mAP under cross-region shift — jigsaw reconstruction, test-set pseudo-labeling, and a public leader who finished fifth"
summary: >-
  An evidence map of the 2020 Global Wheat Detection Research competition:
  detect wheat heads in outdoor field images with bounding boxes, scored by
  mean average precision over an IoU sweep (0.5-0.75, step 0.05), with training
  images from Europe/North America and ~1,000 test images from Australia, Japan
  and China. The first-place (DungNB: source-stratified folds, border-preserving
  mosaic, two-round test-set pseudo-labeling, private 0.6897), second-place
  (OverFeat/Peiyuan Liao: detection-loss validation on a 20% split, EfficientDet-
  D6 with jigsaw reconstruction and dual-BatchNorm semi-supervised learning,
  private 0.6879) and fifth-place (tereka: three EfficientDet phases, test-source
  pseudo-labeling, private 0.6770) write-ups document three different answers to
  the same domain-shift problem — and the public-leader team (tereka, public rank
  1) finished fifth privately while the winner was public rank 15. This is the
  project's first object-detection guide.
learning_card:
  outcome: "Explain how the top teams of a cross-region wheat head detection competition handled IoU-sweep mAP under severe train/test domain shift — source-stratified validation, jigsaw reconstruction, test-set pseudo-labeling and WBF box fusion — and judge why the public leaderboard leader finished fifth privately."
  prerequisites:
    - "Understand object detection with bounding boxes, IoU, confidence ordering and mean average precision; convolutional detectors (EfficientDet, Faster R-CNN, DetectoRS); k-fold cross-validation."
    - "Understand test-time distribution shift and why pseudo-labeling, augmentation and ensembling are used to close it; distinguish box-level fusion (WBF) from prediction blending."
  actual_data_access:
    instructions: "For actual-data work, obtain authorized copies of train.zip/test.zip and the CSV label files from the official data page after signing in and accepting the competition rules; the competition is closed (final submission deadline 2020-08-04 per the rules page; metadata deadline 2020-08-19), so no new submissions are possible. Competition data is not bundled. No executed project is published here."
    url: https://www.kaggle.com/competitions/global-wheat-detection/data
learning_goals:
  - "Read an IoU-sweep detection mAP (0.5-0.75) including the no-ground-truth scoring rule, and contrast it with the Dice empty-vs-empty=1 convention of the segmentation guides."
  - "Compare how three top teams adapted to a test set from different countries: external data with self-made annotations, jigsaw reconstruction with dual-BatchNorm semi-supervised learning, and test-source pseudo-labeling with style/multi-scale robustness."
  - "Evaluate why neither the public leaderboard nor local validation reliably ranked final systems here (public leader fifth privately; two teams reported validation-LB mismatch)."
  - "Recognize WBF, NMS and confidence-ordered box evaluation as detection-specific post-processing layers with no direct segmentation analogue."
  - "Separate author-reported ablations from combined-system results, and recorded score discrepancies (write-up vs API vs repository README) from verified standings."
reviewed_by: review-wheat-205 subagent qwen4-35b-a3b
reviewed_at: '2026-12-07'
kaggle_bible_completeness_level: 2
kaggle_bible_completeness_label: evidence-map
editorial_status: published
kaggle_slug: global-wheat-detection
competition_url: "https://www.kaggle.com/competitions/global-wheat-detection"
end_date: '2020-08-19'
coverage: reviewed
modalities:
  - image
tasks:
  - detection
dataset_characteristics:
  - distribution-shift
  - grouped-entities
  - external-data
metrics:
  - id: rsna-object-detection-ap
    name: "RSNAObjectDetectionAP (mean average precision over an IoU sweep)"
    direction: maximize
    aggregation: >-
      Per the official Evaluation section: IoU(A, B) = |A∩B| / |A∪B| between a
      predicted and a ground-truth bounding box; the metric sweeps IoU thresholds
      from 0.5 to 0.75 in steps of 0.05, computing at each threshold t a
      precision TP(t) / (TP(t) + FP(t) + FN(t)) where a true positive is a single
      predicted object matching a ground-truth object with IoU above t, a false
      positive has no associated ground truth, and a false negative is an
      unassociated ground truth. Boxes are evaluated in order of their submitted
      confidence levels (higher confidence checked first). A single image's
      average precision is the mean of the per-threshold precisions; the returned
      score is the mean over the test-set images. Important official note: if an
      image has no ground-truth objects at all, ANY number of predictions results
      in a score of zero for that image and it is included in the mean. Kaggle's
      competition metadata registers the evaluation algorithm RSNAObjectDetectionAP
      (maximize, id 322, state LEGACY) as a custom metric defined under the
      Evaluation tab; leaderboardPercentage 62 records the public-side share and
      no inspected source states the private share. Higher is better.
    source_id: source-global-wheat-official-overview
solution_ids:
  - solution-global-wheat-1st
  - solution-global-wheat-2nd
  - solution-global-wheat-5th
practice_ids: []
source_ids:
  - source-global-wheat-official-overview
  - source-global-wheat-official-data
  - source-global-wheat-official-rules
  - source-global-wheat-official-leaderboard
  - source-global-wheat-official-api
  - source-global-wheat-official-leaderboard-api
  - source-global-wheat-dataset-paper
  - source-global-wheat-1st-writeup
  - source-global-wheat-1st-code
  - source-global-wheat-2nd-writeup
  - source-global-wheat-2nd-code
  - source-global-wheat-5th-writeup
  - source-global-wheat-9th-writeup
  - source-global-wheat-9th-code
  - source-global-wheat-discovery-index
claims:
  - id: task-01
    statement: >-
      Global Wheat Detection (Kaggle id 19989, May-August 2020) asked
      participants to detect wheat heads — the grain-bearing spikes atop wheat
      plants — from outdoor field images, as a Code Competition hosted by the
      University of Saskatchewan around the Global Wheat Head Dataset (nine
      research institutes from seven countries, joined by GIFS, DigitAg, Kubota
      and Hiphen), and was associated with the CVPPP workshop at ECCV 2020
      (paper deadline 2020-08-09; five best papers invited).
    kind: source-reported
    evidence:
      - source_id: source-global-wheat-official-overview
        locator: "Description section; ECCV 2020 section; Competition Host panel"
        support_summary: "The official description frames wheat head detection for phenotyping (density and size estimation), names the dataset consortium and hosts, and links the ECCV CVPPP workshop."
      - source_id: source-global-wheat-official-api
        locator: "title, briefDescription, competitionHostSegmentId/organization fields"
        support_summary: "The competition metadata confirms the title, brief and the University of Saskatchewan organization."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official framing at access time 2026-12-07; competition closed."
    limitations: "Does not certify current dataset availability; the dataset was not downloaded."
  - id: data-01
    statement: >-
      Training covered more than 3,000 images from Europe (France, UK,
      Switzerland) and North America (Canada); the test set held about 1,000
      images from Australia, Japan and China — a cross-region split. The data
      page describes images of wheat fields with bounding boxes for each
      identified wheat head, notes that not all images include wheat heads,
      records images from many locations worldwide, and defines train.csv as one
      row per bounding box with columns image_id, width, height and bbox as a
      Python-style list [xmin, ymin, width, height]; most test images are hidden
      with a small subset included. Files: train.csv, sample_submission.csv,
      train.zip, test.zip; the Data Explorer reports 643.57 MB and 3,434 files.
      The linked GWHD paper describes the full dataset as 4,700 high-resolution
      RGB images and 190,000 labelled wheat heads from several countries at
      different growth stages and genotypes — a larger population than the
      competition subset.
    kind: source-reported
    evidence:
      - source_id: source-global-wheat-official-overview
        locator: "Description section (training/test region sentence)"
        support_summary: "The official description gives the >3,000 Europe/North-America training images and ~1,000 Australia/Japan/China test images."
      - source_id: source-global-wheat-official-data
        locator: "Data-format, What am I predicting, Files, Columns, Data Explorer sections"
        support_summary: "The data page gives the per-bbox CSV structure, the bbox coordinate convention, the hidden-test note and the file inventory with 643.57 MB / 3,434 files."
      - source_id: source-global-wheat-dataset-paper
        locator: "Abstract (4,700 images / 190,000 labelled heads sentence)"
        support_summary: "The GWHD paper abstract states the full-dataset scale and its multi-country, multi-genotype, multi-growth-stage coverage."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official prose at access time; the paper describes the full GWHD dataset, not only the competition subset."
    limitations: "Row counts, the empty-image fraction and the per-source image counts were not verified from the files; the dataset was not downloaded; the data page's license section did not render (see gaps-01)."
  - id: metric-01
    statement: >-
      Submissions were scored by RSNAObjectDetectionAP: mean average precision
      over an IoU sweep of 0.5 to 0.75 with step 0.05, where per-threshold
      precision is TP/(TP+FP+FN), boxes are matched in submitted-confidence
      order, each image's AP is the mean of its per-threshold precisions, and the
      score is the mean over test images. Official note: an image with no
      ground-truth objects that receives any predictions scores zero and is
      included in the mean. Kaggle registers the metric as a custom evaluation
      algorithm (id 322, maximize, LEGACY) defined under the Evaluation tab; the
      metadata records leaderboardPercentage 62 for the public side, and no
      inspected source states the private share.
    kind: source-reported
    evidence:
      - source_id: source-global-wheat-official-overview
        locator: "Evaluation section (IoU formula, threshold sweep, TP/FP/FN definitions, confidence ordering, empty-GT note, per-image mean)"
        support_summary: "The official Evaluation prose gives the full metric definition including the no-ground-truth scoring rule."
      - source_id: source-global-wheat-official-api
        locator: "evaluationAlgorithm field (RSNAObjectDetectionAP, isMax true, id 322, state LEGACY), categories custom-metric note, leaderboardPercentage 62"
        support_summary: "The competition metadata registers the maximized custom metric and the 62% public-side leaderboard share."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official ranking metric for this competition only; scores are not comparable to other competitions or to segmentation Dice/IoU metrics."
    limitations: "The official prose pins only the false-positive side of the empty-ground-truth rule; it does not state the score for an image with no ground truth and no predictions, which the inspected sources leave undefined. The private-split percentage is not stated anywhere inspected."
  - id: submission-01
    statement: >-
      Submissions were a required submission.csv with header image_id,
      PredictionString, where each row lists ALL bounding boxes for one image as
      space-delimited "confidence x y width height" tuples (example
      "ce4833752,0.5 0 0 100 100") and an empty PredictionString denotes no
      predicted boxes. As a Code Competition, submissions had to run through
      notebooks with CPU run-time <= 9 hours, GPU run-time <= 6 hours, no
      internet access, no TPU submissions (TPUs allowed for training), no custom
      packages, while freely and publicly available external data — including
      pre-trained models — was allowed.
    kind: source-reported
    evidence:
      - source_id: source-global-wheat-official-overview
        locator: "Submission File section; Code Requirements section"
        support_summary: "The official pages give the submission format example, the empty-string convention and the notebook/kernel constraints including the external-data permission."
      - source_id: source-global-wheat-official-api
        locator: "requiredSubmissionFilename, onlyAllowKernelSubmissions fields"
        support_summary: "The metadata confirms submission.csv as the required filename and kernel-only submissions."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Historical submission format and code-competition constraints."
    limitations: "The overview's Code-Requirements link in the Description blockquote points at the global-wheat-classification slug — an observed official-page quirk, recorded, not resolved."
  - id: lifecycle-01
    statement: >-
      The competition was enabled 2020-05-04 (metadata 2020-05-04T18:21:07Z;
      overview "Start May 4, 2020"); the entry deadline and team-merger deadline
      were 2020-07-28 (metadata explicit deadlines; overview and rules
      timelines); the rules page and overview timeline name August 4, 2020
      11:59 PM UTC as the final submission deadline, while the metadata deadline
      field carries 2020-08-19T01:59:00Z and the overview header shows "Close
      Aug 18, 2020" with a "Late Submission" chip. The record state is closed,
      the competition is locked, and the final leaderboard is verified. The
      three deadline figures are recorded together without resolution; end_date
      uses the metadata deadline date, which matches the repository inventory
      row.
    kind: source-reported
    evidence:
      - source_id: source-global-wheat-official-api
        locator: "dateEnabled, deadline, teamMergerExplicitDeadline, prohibitNewEntrantsExplicitDeadline, finalLeaderboardHasBeenVerified, locked fields"
        support_summary: "The metadata gives the enable date, the 2020-08-19T01:59:00Z deadline field, the 2020-07-28 merger/entry deadlines, and the verified/locked state."
      - source_id: source-global-wheat-official-rules
        locator: "Competition Timeline section"
        support_summary: "The rules timeline names Start May 4, 2020; merger and entry deadlines July 28, 2020; final submission deadline August 4, 2020 11:59 PM UTC."
      - source_id: source-global-wheat-official-overview
        locator: "Timeline section; header Start/Close chips with Late Submission label"
        support_summary: "The overview timeline matches the rules deadlines and the header shows Close Aug 18, 2020 with a Late Submission chip."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official pages and metadata at access time 2026-12-07."
    limitations: "No inspected source explains the gap between the August 4 final-submission deadline and the August 18/19 close; the Late Submission chip suggests a late window but its rules are not documented in the inspected sources."
  - id: rules-01
    statement: >-
      The rules allowed up to 5 submissions per day with up to 2 final
      submissions for judging, team size at most 5, and team mergers subject to
      the submission-count cap; total prizes were USD 15,000 split
      8,000/4,000/3,000 (3 prizes, matching the metadata numPrizes and reward
      fields); the winner license type was open source (MIT, no commercial-use
      limits) and data access/use was recorded as open source (MIT) in the
      competition-specific terms, while the metadata license reads "Subject to
      Competition Rules"; automated machine learning tools were permitted; and
      employees of listed Competition Entities (Arvalis, INRAE, Rothamsted,
      ETHZ, CSIRO, NARO, University of Saskatchewan, University of Queensland
      and others) could enter but not win prizes.
    kind: source-reported
    evidence:
      - source_id: source-global-wheat-official-rules
        locator: "Submission Limits; Team Limits; COMPETITION-SPECIFIC TERMS (prizes, winner license, data access and use); Sections A.1-A.3"
        support_summary: "The rules page states the submission limits, prize split, MIT winner and data licenses, AMLT permission and the Competition Entities eligibility clause."
      - source_id: source-global-wheat-official-api
        locator: "maxDailySubmissions, numScoredSubmissions, maxTeamSize, numPrizes, reward, license fields"
        support_summary: "The metadata confirms 5 daily submissions, 2 scored finals, team size 5, 3 prizes, USD 15,000 and the 'Subject to Competition Rules' license label."
      - source_id: source-global-wheat-official-overview
        locator: "Prizes section"
        support_summary: "The overview prizes panel lists the same 8,000/4,000/3,000 split."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Historical rules at competition time."
    limitations: "The data page's own license section did not render; the MIT data-access figure comes from the rules page, and the metadata license label differs — both are recorded as they appear."
  - id: leaderboard-01
    statement: >-
      The verified final private standings (1,742 ranked entries) begin: rank 1
      DungNB 0.6897, rank 2 OverFeat (Peiyuan Liao) 0.6879, rank 3 Javu 0.6839,
      rank 4 Gultekin Gunduz 0.6800, rank 5 tereka 0.6770, rank 6 EFF Charge!
      0.6768, rank 7 Triticum aestivum 0.6756, rank 8 AVIK DAS 0.6746, rank 9
      katz-kashani-amir (Miras Amir, OrKatz, QuantScientist) 0.6741, rank 10
      Dami 0.6735 — a top-10 spread of 0.0162. The same teams' public ranks were
      15, 3, 181, 18, 1, 13, 17, 343, 4 and 387: the public-leader team
      (tereka, 0.7746 public) finished fifth privately, the winner was public
      rank 15, and Javu moved from public 181 to private 3. The rendered
      leaderboard page omitted ranks 1, 2, 5, 13 and 34; every rendered row
      (ranks 3-49 present) matches the leaderboard API's scores and team names
      exactly.
    kind: source-reported
    evidence:
      - source_id: source-global-wheat-official-leaderboard-api
        locator: "privateLeaderboard ranks 1-10 and publicLeaderboard entries for the same teamIds; teams array names/members"
        support_summary: "The leaderboard API gives the private standings, team names, members and the public ranks quoted above."
      - source_id: source-global-wheat-official-leaderboard
        locator: "Rendered standings rows (ranks 3, 4, 6-12, 14-33, 35-49 present; ranks 1, 2, 5, 13, 34 absent on 2026-12-07)"
        support_summary: "Every present rendered row matches the API exactly (verified programmatically at access time); the omitted rows include the top two and the rank-5 team."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Final private leaderboard computed at close and verified (metadata finalLeaderboardHasBeenVerified true); public scores computed on the public-side share (leaderboardPercentage 62), whose private complement is not stated in inspected sources."
    limitations: "The rendered page's missing rows are a recorded render gap, not resolved; the public/private rank pairing comes from the API, which does not state split percentages."
  - id: approach-01
    statement: >-
      The reviewed top solutions converge on EfficientDet-family detectors with
      heavy augmentation and box-level ensembling, and diverge on validation and
      on how they attacked the train/test distribution gap. First place trained
      EfficientDet-d7/d6/d5 and Faster RCNN FPN on source-stratified 5-fold
      splits with a border-preserving 4-image mosaic, MixUp, data cleaning and
      two external datasets with author-made annotations, ensembled 9 models by
      Weighted-Boxes-Fusion (old testset 0.7629/0.7096), then ran two sequential
      pseudo-labeling rounds on the hidden test set reaching the final 0.7656
      public / 0.6897 private. Second place distrusted mAP and the public
      leaderboard, validated with "relative detection loss" on a 20% stratified
      split with manually inspected bad-box removal, settled on a
      default-configured EfficientDet-D6 after DetectorRS passed only ~0.72 LB,
      and layered jigsaw reconstruction of the original full-size images (with an
      automatic edge-box merge procedure) plus dual-BatchNorm semi-supervised
      training treating jigsaw images as a separate distribution. Fifth place ran
      three EfficientDet phases — test-image pseudo-labeling for "test source"
      knowledge, all-training B5 with EMA and multi-scale prediction, and a WBF
      kernel ensemble with a pseudo-labeled B5 — and documented a failed
      detection-threshold turn. The ninth-place team (reviewed, no solution
      record) added style transfer using the small test set as style, 1,330
      jigsaw puzzle crops with pseudo-labelled boxes, and reported the clearest
      validation-LB mismatch ("our validation scores did not correlate well with
      the Kaggle LB"), shifting selection to the leaderboard.
    kind: editorial-inference
    evidence:
      - source_id: source-global-wheat-1st-writeup
        locator: "Summary; Data Processing; Model; Performance; Pseudo labeling"
        support_summary: "The write-up documents the mosaic/mixup/cleaning/external-data recipe, source-stratified folds, the 9-model WBF ensemble and both pseudo-labeling rounds."
      - source_id: source-global-wheat-2nd-writeup
        locator: "Validation paragraph; DetectorRS/D6 paragraphs; jigsaw and semi-supervised paragraphs"
        support_summary: "The write-up documents the detection-loss validation choice, the model-scale reasoning, the jigsaw reconstruction with edge-box merging and the dual-BN semi-supervised design."
      - source_id: source-global-wheat-5th-writeup
        locator: "TL;DR; Solution phases; Why Shakedown"
        support_summary: "The write-up documents the three-phase EfficientDet pipeline, the test-source pseudo-labeling motive and the threshold-turning failure."
      - source_id: source-global-wheat-9th-writeup
        locator: "Summary; Jigsaw puzzles; Validation approach; Observations; What didn't work"
        support_summary: "The write-up documents the MMDetection ensemble, jigsaw crops with pseudo boxes, style transfer from the test set, the validation-LB mismatch and the unsuccessful list."
    supports_claim_refs:
      - leaderboard-01
      - solution-global-wheat-1st#final-01
      - solution-global-wheat-2nd#validation-01
      - solution-global-wheat-5th#approach-01
    reproduction_ids: []
    conditions: "Comparison of the inspected write-ups of ranks 1, 2, 5 and 9; rank scores from the leaderboard API."
    limitations: "These are not controlled comparisons; no team ablated its domain-shift strategy against the others, and the second- and ninth-place write-ups report no verified final scores (the ninth's stated final figures conflict with the API — see comparability-01)."
  - id: domain-shift-01
    statement: >-
      The official description's regional split (training from Europe and North
      America; test from Australia, Japan and China) matches the authors' own
      shift diagnoses: the second-place team showed sources are trivially
      separable (a simple CNN source-classifier at 99.99% validation accuracy;
      metric learning at 80%+ embedding homogeneity across unseen sources) and
      built jigsaw reconstruction and distribution-aware BatchNorms around it;
      the ninth-place team assumed usask_1/ethz_1 heads differ from the test
      sources (UTokyo_1, UTokyo_2, UQ_1, NAU_1), excluded them from validation,
      and used test images as style-transfer sources. The realized standings show
      the consequence: the public leader finished fifth privately, rank 3 moved
      from public 181 to private 3, and rank 8 from public 343 to private 8.
    kind: editorial-inference
    evidence:
      - source_id: source-global-wheat-official-overview
        locator: "Description section (train/test region sentence)"
        support_summary: "The official description establishes the cross-region train/test split."
      - source_id: source-global-wheat-2nd-writeup
        locator: "Data insights paragraph (source-classifier and metric-learning figures)"
        support_summary: "The author quantifies source separability as the core distribution problem."
      - source_id: source-global-wheat-9th-writeup
        locator: "Validation approach paragraph (source assumptions; test-set style transfer)"
        support_summary: "The team's validation design and style-transfer choice are built on the same source-level shift assumption."
      - source_id: source-global-wheat-official-leaderboard-api
        locator: "publicLeaderboard/privateLeaderboard rank pairs for ranks 1-10"
        support_summary: "The API pairing shows the public/private rank inversions quoted."
    supports_claim_refs:
      - leaderboard-01
      - data-01
    reproduction_ids: []
    conditions: "Editorial synthesis of the official description, author accounts and verified standings at access time 2026-12-07."
    limitations: "The source-separability figures are author-reported; the inversion pattern is observed, not causally attributed — no inspected source isolates which adaptation caused which rank movement."
  - id: lesson-01
    statement: >-
      Bounded lesson: under IoU-sweep detection mAP with a cross-region test set,
      the reviewed sources do not identify a winning validation protocol — they
      show that leaderboard-chasing was unreliable on both sides. The public
      leader finished fifth privately; the fifth-place team's detection-threshold
      turn failed ("lower threshold is better in private ... I can not get
      selection"); and two teams reported validation-LB mismatch (second place
      distrusted mAP as a "heavy processed result" and the ninth place measured
      poor correlation, shifting to the LB). What the top teams shared instead is
      test-distribution adaptation and robustness: pseudo-labeling on test data
      (all three registered solutions plus the ninth-place team), jigsaw
      reconstruction of the source images (second and ninth place), style
      transfer from test images (ninth place), heavy augmentation and multi-scale
      inference (all), and box-level WBF fusion (all registered solutions). The
      sources do not rank these adaptations against each other.
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - approach-01
      - domain-shift-01
      - leaderboard-01
      - solution-global-wheat-5th#threshold-01
      - solution-global-wheat-2nd#validation-01
    reproduction_ids: []
    conditions: >-
      Single-competition, author-reported evidence from one 2020 detection
      competition with a code-competition kernel budget; the adaptation list is
      descriptive, not comparative.
    limitations: >-
      No controlled comparison of adaptations exists in the reviewed sources;
      the ninth-place team's quantitative deltas are author-reported public-LB
      observations; and the metric's empty-ground-truth rule is only partially
      documented (metric-01 limitations), so empty-image handling cannot be
      compared across metrics from these sources.
  - id: comparability-01
    statement: >-
      Comparability caveats: (1) the top-10 private spread is 0.0162
      (0.6897→0.6735) with large public/private rank inversions (public 1 →
      private 5; public 181 → private 3), so public ranks carry weak signal about
      final placement; (2) the ninth-place write-up's stated final pipeline
      figures (0.7262 private / 0.7734 public) conflict with the leaderboard API
      (0.6741 private; 0.7725 public, rank 4) and are recorded without
      resolution; (3) the second-place repository README reports "Final Ranking:
      3/2245" and public 0.7700 against the API's rank 2 and 0.7727 — the
      private 0.6879 matches exactly, the rest is recorded unresolved; (4) the
      first-place write-up lists EfficientDet-d7 768 Fold0 Valid AP 0.709 while
      its repository README lists 0.710; (5) the first-place write-up's
      "old testset"/"new testset" distinction is author-reported without official
      prose documenting the change; (6) the ninth-place team's claim that
      "YOLOV5 was disqualified" is author-reported, not organizer-verified in the
      inspected sources; (7) no inspected source states the private-split
      percentage (only leaderboardPercentage 62 for the public side); (8) the
      metric's empty-ground-truth rule is documented only for the
      false-positive side.
    kind: editorial-inference
    evidence:
      - source_id: source-global-wheat-official-leaderboard-api
        locator: "privateLeaderboard/publicLeaderboard top-10 rows"
        support_summary: "The API rows give the spread, the inversions and the values the write-ups/READMEs conflict with."
      - source_id: source-global-wheat-9th-writeup
        locator: "Final submission pipeline line (0.7262/0.7734); What we didn't do (YOLOV5 disqualified)"
        support_summary: "The write-up states the conflicting final figures and the author-reported YOLOv5 disqualification."
      - source_id: source-global-wheat-2nd-code
        locator: "README.md (Final Ranking 3/2245; Private/Public 0.6879/0.7700)"
        support_summary: "The README reports the ranking and public figures that diverge from the API."
      - source_id: source-global-wheat-1st-writeup
        locator: "Performance section (Fold0 0.709/0.746); old/new testset lines"
        support_summary: "The write-up gives the 0.709 fold figure and the old/new testset distinction."
    supports_claim_refs:
      - leaderboard-01
      - metric-01
    reproduction_ids: []
    conditions: "Editorial synthesis of the inspected sources at the access date 2026-12-07."
    limitations: "Points (1)-(8) are recorded caveats; none is resolved by an independent reproduction, and none was performed."
  - id: gaps-01
    statement: >-
      Known gaps: the rendered leaderboard omits ranks 1, 2, 5, 13 and 34; the
      data page render truncates at the License heading (the MIT data-access
      figure rests on the rules page); the second- and ninth-place write-up
      renders expose no author/citation block or comment thread; the third-place
      discussion topic is deleted (only community comments survive, hinting at
      YOLOv3-darknet53 weights and a copied public kernel plus pseudo epochs);
      the second-place write-up's code link (liaopeiyuan/TransferDet) returns 404
      and the registered repository identity (pgsrv/TransferDet) is an inference;
      the farid index's rank-30, rank-34 and rank-42 solution links and the
      leaderboard-render write-up links for ranks 30 and 42 were not fetched;
      the first-place fold stratification mechanics, the fifth-place final fold
      structure and the fifth-place hardware are undocumented; exact dataset
      counts, the empty-image fraction and the old/new testset change are
      unverified; no reproduction was executed and competition data was not
      downloaded.
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - leaderboard-01
      - data-01
      - approach-01
    reproduction_ids: []
    conditions: "Gaps in the inspected sources at the access date 2026-12-07."
    limitations: "Details may exist in the unread write-ups (ranks 30, 34, 42), forum threads, kernels or archived pages; none were read here."
  - id: experiment-01
    statement: >-
      Suggested first experiment: on data you are authorized to use, freeze a
      source-aware split (hold out source groups — and, if source labels are
      recoverable, groups resembling the test regions), then train one
      EfficientDet-family baseline with a heavy augmentation recipe and hold
      training fixed while comparing three test-distribution adaptations on a
      held-out slice that mimics the test distribution: (a) no adaptation,
      (b) pseudo-labeling on the visible test subset, (c) style-transfer or
      mosaic augmentation toward the test distribution — evaluating with a
      detection loss and box-level metrics rather than the public leaderboard,
      and stopping if the adaptations differ within fold-to-fold noise.
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - lesson-01
      - domain-shift-01
    reproduction_ids: []
    conditions: "Requires authorized competition data, a fixed seed and an unchanged training budget across the three adaptations; this is a proposal, not a measured result."
    limitations: "Expected gains are unknown; the competition is closed, so the experiment applies only to the historical data release; the visible-test-subset pseudo-labeling step presumes a hidden-test structure that only this competition provided."
---

# Global Wheat Detection: IoU-sweep mAP under cross-region shift — jigsaw reconstruction, test-set pseudo-labeling, and a public leader who finished fifth

This Level 2 evidence map covers the 2020 Global Wheat Detection Research competition: detect wheat heads in outdoor field images with bounding boxes, scored by mean average precision over an IoU sweep (0.5–0.75, step 0.05), with training images from Europe and North America and about 1,000 test images from Australia, Japan and China. It compares the first-, second- and fifth-place solutions from their own write-ups, with the first- and second-place teams' code, registers the ninth-place write-up as reviewed context, and anchors the official metric, rules and final standings on the Kaggle APIs. It is the project's first object-detection guide, and it is not a reproduction. [claim:task-01]

## At a glance

Participants detected wheat heads — the grain-bearing spikes atop wheat plants — in outdoor field images built from the Global Wheat Head Dataset, a cross-institution collection led by nine research institutes from seven countries; the competition was associated with the CVPPP workshop at ECCV 2020 and ran as a Code Competition (notebook-only submissions). [claim:task-01] The metric is RSNAObjectDetectionAP: mean average precision over an IoU sweep of 0.5 to 0.75 with step 0.05, boxes matched in submitted-confidence order, and — the rule that shapes every reviewed solution — an image with no ground-truth objects that receives any predictions scores zero and is included in the mean. [claim:metric-01] Submissions were `image_id,PredictionString` rows of space-delimited "confidence x y width height" tuples, with an empty string denoting no boxes. [claim:submission-01] The competition ran from 4 May to a 28 July entry deadline with an August 4 final-submission deadline in the rules/overview timelines and an August 19 metadata deadline (Late Submission chip), and is closed with a verified final leaderboard. [claim:lifecycle-01] The instructive part is the domain shift: training images came from Europe and North America, test images from Australia, Japan and China [claim:data-01], the public-leader team finished fifth privately, and the reviewed top teams attacked the gap with pseudo-labeling on test data, jigsaw reconstruction of the source images, style transfer, and heavy augmentation — while two teams reported that neither validation nor the public leaderboard ranked systems reliably [claim:domain-shift-01] [claim:lesson-01].

**Coverage:** reviewed. Registered sources: the official overview (full live render: Description, Evaluation, Timeline, Prizes, Code Requirements), the data page (render truncates at the License heading), the rules page (full render), the rendered leaderboard (ranks 1, 2, 5, 13, 34 absent; all present rows match the API), the competition metadata API and the leaderboard API (both direct GET), the GWHD dataset paper (arXiv abstract), the first-, second-, fifth- and ninth-place write-ups (r.jina.ai renders; the second- and ninth-place renders lack author/citation blocks), the first- and second-place code repositories and the ninth-place repository, and the farid discovery index (the deleted third-place topic is retained as an unlinked orphan render-gap record, per the Sources section). Three structured solution records are registered (1st, 2nd, 5th place); the ninth-place write-up was reviewed in full but ships without a solution record; the third-place topic is deleted and the second-place write-up's own code link is 404. The rank-30, rank-34 and rank-42 write-up links remain leads. [claim:gaps-01]

**Suggested first experiment — editorial inference:** freeze a source-aware split, train one EfficientDet-family baseline with heavy augmentation, then hold training fixed and compare three test-distribution adaptations on a held-out slice mimicking the test distribution — no adaptation, pseudo-labeling on the visible test subset, and style-transfer/mosaic augmentation toward the test distribution — evaluating with detection loss and box-level metrics rather than the public leaderboard; stop if the adaptations differ within fold-to-fold noise. [claim:experiment-01] This is a design sketch, not a reproduction, and presumes authorized data and a fixed seed.

## Evidence summary

Three top-team write-ups were inspected live on 2026-12-07 (ranks 1, 2, 5) plus the ninth-place write-up and the first-/second-/ninth-place repositories. The evidence summary is built around one axis: how each team attacked the train/test distribution gap. First place (DungNB, solo — his first solo gold medal) used source-stratified 5-fold splits, a border-preserving 4-image mosaic, MixUp, heavy augmentation, box cleaning and two external datasets (SPIKE wheat spikes with noisy labels handled by a 20-epoch warm-up without mixup, then 80 epochs with mixup on trainset+Wheat2017), ensembling 9 EfficientDet/Faster-RCNN models by WBF (old testset 0.7629 public / 0.7096 private) before two sequential pseudo-labeling rounds on the hidden test set reached the verified final 0.7656 public / 0.6897 private (rank 1). [claim:approach-01] Second place (OverFeat / Peiyuan Liao, solo) treated the data as noisy-label plus severe-domain-shift: validation by "relative detection loss" on a 20% stratified split with manually inspected bad-box removal, mAP distrusted as a "heavy processed result", a default-configured EfficientDet-D6 after DetectorRS passed only ~0.72 LB, jigsaw reconstruction of the original full-size images with an automatic edge-box merge, and dual-BatchNorm semi-supervised training treating jigsaw images as a separate distribution — no final score reported in the post; the API records private 0.6879 (rank 2). Fifth place (tereka, solo) held public rank 1 (0.7746) and finished private rank 5 (0.6770): three EfficientDet phases (B3 test-image pseudo-labeling for "test source" knowledge; all-training B5 with EMA and multi-scale prediction at 0.766 public; WBF kernel ensemble with a pseudo-labeled B5 at 0.7752 public), a documented failed detection-threshold turn ("lower threshold is better in private ... I can not get selection"), and heavy augmentation for robustness instead. The ninth-place team (Miras Amir, Or Katz, Shlomo Kashani — reviewed, no solution record) added style transfer from the small test set, 1,330 jigsaw puzzle crops with pseudo-labelled boxes, and the clearest validation-LB mismatch report, plus author-reported ablation deltas (pseudo-labeling DetectoRS 0.7582→0.7691; SPIKE 0.7582→0.7592; jigsaw crops 0.7513→0.7582). The official pages supply the IoU-sweep mAP definition with the empty-ground-truth rule, the notebook-only code constraints, the timeline and the MIT winner/data licenses; the leaderboard API supplies the verified standings where the top-10 spread is 0.0162 and the public leader finished fifth. Known gaps: the leaderboard render omits ranks 1/2/5/13/34, the data page's license section did not render, the third-place topic is deleted, and the second-place code link is 404. [claim:gaps-01]

## Problem, data, and evaluation

The task is object detection of wheat heads in outdoor field images: predict bounding boxes around each wheat head, and predict no boxes when there are none. [claim:task-01] The data come from the Global Wheat Head Dataset, led by nine research institutes from seven countries and joined by GIFS, DigitAg, Kubota and Hiphen; the overview's regional split is more than 3,000 training images from Europe (France, UK, Switzerland) and North America (Canada) against about 1,000 test images from Australia, Japan and China. [claim:data-01] The data page defines train.csv as one row per bounding box with image_id, width, height and a bbox list [xmin, ymin, width, height], notes that not all images include wheat heads, and records that most test images are hidden with a small subset included; the Data Explorer reports 643.57 MB and 3,434 files. [claim:data-01] The linked GWHD paper describes the full dataset as 4,700 high-resolution RGB images and 190,000 labelled wheat heads — a larger population than the competition subset, recorded separately. [claim:data-01]

The metric is RSNAObjectDetectionAP, maximized: IoU(A,B) = |A∩B|/|A∪B| per box pair; a sweep of IoU thresholds 0.5 to 0.75 with step 0.05; per-threshold precision TP/(TP+FP+FN) with boxes evaluated in submitted-confidence order; per-image AP as the mean of the per-threshold precisions; final score as the mean over test images. [claim:metric-01] Two consequences shape every reviewed solution. First, the empty-ground-truth rule: an image with no ground-truth objects that receives any predictions scores zero and is included in the mean — the detection inverse of the Dice empty-vs-empty=1 convention used in the project's segmentation guides, and only half-documented here (the no-prediction-empty-ground-truth case is not stated in the inspected prose). [claim:metric-01] Second, confidence ordering means the submission's confidence values decide which boxes are checked first, so calibration and score thresholds are part of the metric interface, not just post-processing. Submissions were `image_id,PredictionString` rows of "confidence x y width height" tuples in a required submission.csv, under code-competition constraints (notebook-only, CPU ≤ 9h / GPU ≤ 6h, no internet, no TPU submissions, no custom packages, freely available external data allowed). [claim:submission-01] The rules permitted up to 5 submissions per day with 2 final selections, team size ≤ 5, MIT winner and data licenses, and AMLT use. [claim:rules-01]

## Approaches

**First place (DungNB / @nguyenbadung, solo, private 0.6897, public rank 15).** Source-stratified 5-fold splits (by source prefixes usask_1, arvalis_1, arvalis_2...), Adam 5e-4 for EfficientDet and SGD 5e-3 for Faster RCNN FPN with cosine annealing and nvidia-apex mixed precision; a custom border-preserving mosaic combining four training images, MixUp, a heavy augmentation stack (RandomCrop, flips, ToGray, Gaussian noise, motion/median blur, CLAHE, sharpen, emboss, brightness/contrast, hue/saturation), data cleaning (boxes below 10px deleted; too-big boxes fixed) and two external datasets — SPIKE wheat spikes (labels "very noisy", handled by a 20-epoch warm-up without mixup) and Wheat 2017 — with author-created annotations cropped to 1024x1024 after contacting the authors. The 9-model WBF ensemble (EfficientDet-d7 768 all folds, d7 1024 folds 1/3, d5 512 fold 4, Faster RCNN FPN resnet152 1024 fold 1) scored 0.7629 public / 0.7096 private on the old testset; two sequential pseudo-labeling rounds on the hidden test set with EfficientDet-d6 640 (Round 1: 10 epochs from the base checkpoint; Round 2: 6 more epochs from Round 1) reached 0.7656 public / 0.6897 private on the new testset — matching the verified rank-1 entries exactly. TTA used 8 combinations (hflip/vflip/rot90 × original); hardware was a Tesla V100 32GB plus a 2080 Ti 11GB; gradient accumulation "didn't work". A no-external-data run (d7 768, Fold0) reached 0.7403 public vs 0.746 with external data. [claim:approach-01]

**Second place (OverFeat / Peiyuan Liao, solo, private 0.6879, public rank 3).** The most reflective account: the author diagnosed noisy boxes (annotator disagreement including an automatic Yolov3 annotator — 10% and 5% coordinate degradation both hurt performance) and noisy anchors (1024 crops of larger images; edge heads annotated only when ≥ 1/3 visible), and showed sources are trivially separable (CNN source-classifier 99.99% validation accuracy; metric learning 80%+ homogeneity across unseen sources). Validation was "relative detection loss" on a 20% stratified split with bad boxes removed by manual inspection; mAP was distrusted as "a heavy processed result" and the public leaderboard taken "with a grain of salt"; no large ensemble was attempted for lack of time. DetectorRS "only managed to get pass 0.72 LB", so the system settled on EfficientDet-D6 with COCO-pretrained weights and default settings (anchors unchanged — KNN anchor clustering was worse; default huber + focal loss) after D0-D7 tests and 10+ dissected techniques ("simplicity and elegance prevailed"). The augmentation recipe (albumentations, Cutout included) mixed normal/cutmix/1:1-mixup samples per epoch (~1/3 each; the beta mixup failed). WBF over 8x TTA with box exclusion gave a baseline of "around 0.753" public. Jigsaw reconstruction restored the original full-size images; fractured edge boxes were merged by an automatic procedure (coordinates divisible by 1024 → prune → edge-segment matching → pairwise IoU → greedy pairing) after manual correction was abandoned, and images were fed uncropped with 0.5 probability ("ablation experiments ... does improve", no numbers). Semi-supervised learning treated jigsaw images as a separate distribution: first a weighted two-image loss ("A Simple Semi-Supervised Learning Framework for Object Detection"), then the "Adversarial Examples Improve Image Recognition" dual-BatchNorm trick (baseline BN stats copied and replicated twice; separate stage-2 norms; inference on the original distribution); 7-split per-source norms improved locally but not on the public leaderboard. A detection FixMatch variant did not fit the GPU at 1024; STAC, SplitBatchNorm, Pi-Model and Mean Teacher did not fit the kernel eval time frame; the backbone was frozen to train within 16GB VRAM. The post reports no final score. [claim:approach-01]

**Fifth place (tereka, solo, private 0.6770, public rank 1).** Three phases: (1) an EfficientDet-B3 5-fold model pseudo-labeled the ~10 visible test images for "test source" knowledge; (2) EfficientDet-B5 trained on all data with EMA as the ensemble technique — AdamW 100 epochs at 640/batch 4 "for bn parameter turning", then 40 epochs at 1024/batch 1 with BN frozen, cosine annealing, augmentations Mixup/Mosaic/Scale/Hue/RandomBrightness/Cutout/GridMask — predicting multi-scale (1280, 768, 1024 × 4 flips) at 0.766 public; (3) the submission kernel ensembled B5 All + B4 All + a pseudo-labeled B5 (1024, 5 epochs, EMA, AMP) via WBF at Public 0.7752. The author's "Why Shakedown?" section documents the failed detection-threshold turn — "lower threshold is better in private. When setting threshold 0.1, the score go to 0.695. but I can not get selection" (clarified in comments as the detection threshold, not the IoU threshold) — and the choice of heavier augmentation for robustness. Comments: best public 0.7700 without pseudo-labeling; the pseudo-only ensemble at 0.7747 (±0.0001); plans to publish the kernel/notebook ("many junk codes"). No code repository is linked. [claim:approach-01]

**Context standings without structured records.** Rank 3 Javu (0.6839 private, public rank 181): the farid-listed discussion topic is deleted; surviving comments hint at a YOLOv3-darknet53 weight dependency (weights not public), a claimed Kaggle not-re-run bug with a commenter's re-run scoring 0.6266, and an observation that the third-ranked version was a copied public kernel plus a couple of pseudo-labeling epochs — community context only, not evidence of the system. Rank 9 katz-kashani-amir (0.6741 private, public rank 4; Miras Amir, Or Katz, Shlomo Kashani): MMDetection ensemble of DetectoRS (ResNet50) and UniverseNet+GFL (Res2Net101) after evaluating GFocal, ATSS, UniverseNet, DetectorRS and SOLO-v2 (noting COCO mAP does not directly correlate with wheat mAP); 1,330 jigsaw puzzle images with pseudo-labelled boxes (border-box collection unsuccessful); style transfer using the small test set as style; pseudo-label acceptance rule mean(scores > 0.75) > 0.6, one round, original + 3× pseudo test data; WBF with rankdata score scaling, weights [0.65, 0.35], iou_thr 0.55, score_thr 0.45; TTA6 (scales 1408/1536 × orig/h/v flips); validation by MultilabelStratifiedKFold 5 folds stratified by box count/median area/source with usask_1/ethz_1 excluded — "our validation scores did not correlate well with the Kaggle LB", so selection shifted to the leaderboard; models trained on the first fold only. Author-reported deltas: jigsaw pseudo crops 0.7513→0.7582, pseudo-sampling tuning 0.7709→0.7729, pseudo-labeling DetectoRS 0.7582→0.7691 and UniverseNet-R50 0.7494→0.7627, SPIKE 0.7582→0.7592, dropping usask1/ethz1 from pseudo 0.7678→0.7691. Didn't work: Wheat Ears Detection Dataset (CV improved, LB did not), more than one pseudo round with the same model, scale-aware testing, Rotate90 TTA. Didn't do: MMDetection+YOLOv5 ensemble ("YOLOV5 was disqualified" — author-reported), MMDetection+EfficientDet (last-day attempt, poor). The write-up's stated final figures (0.7262 private / 0.7734 public) conflict with the API (0.6741 / 0.7725, rank 4) and are recorded unresolved. [claim:comparability-01]

## Validation strategy

The three registered solutions validated differently, and only the first documents a fold protocol. First place used 5-fold stratified-kfold splits by image source, with per-fold Valid AP and public-LB AP driving ensemble membership; the source-prefix stratification mechanics are not documented beyond "by source". Second place used no folds at all: a 20% stratified split with manually inspected bad-box removal and "relative detection loss" for within-class model comparison, treating the public leaderboard as weak feedback and skipping large ensembling. Fifth place documented no validation protocol; the phase-1 B3 model used 5 folds, the final B4/B5 models' fold structure is unstated, and selection appears LB- and judgment-driven. The ninth-place team (context) built the most elaborate split — MultilabelStratifiedKFold 5 folds stratified by box count, median box area and source, puzzle-leak-free, with usask_1/ethz_1 excluded because they were assumed unlike the test sources — and reported that it did not correlate with the LB beyond global model ordering. [claim:approach-01] [claim:domain-shift-01]

A comparability caveat applies to the whole leaderboard: the public-side share is 62% (leaderboardPercentage) and the private share is not stated in inspected sources, yet the realized divergence was large — the public leader finished fifth privately, rank 3 moved from public 181 to private 3, and rank 8 from public 343 to private 8 — consistent with the official regional train/test split. [claim:leaderboard-01] [claim:data-01]

## Top-solution comparison

| Rank | Team | Score (private) | Public rank | Approach | Validation | Decisive domain-shift layer |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | DungNB (solo) | 0.6897 | 15 | EffDet d7/d6/d5 + Faster RCNN FPN; border-preserving mosaic, MixUp, cleaning; external SPIKE + Wheat2017 | Source-stratified 5-fold | Two sequential test-set pseudo-labeling rounds; 9-model WBF |
| 2 | OverFeat / Peiyuan Liao (solo) | 0.6879 | 3 | EffDet-D6 default config; jigsaw reconstruction; dual-BN semi-supervised | Detection loss on 20% split (no folds) | Distribution-aware BNs + uncropped feeding (no numbers reported) |
| 5 | tereka (solo) | 0.6770 | 1 | EffDet B3/B4/B5 phases; multi-scale + 4-flip prediction; WBF kernel ensemble | Undocumented | Test-source pseudo-labeling; heavy augmentation after failed threshold turn |

Rank provenance: all three rank values use basis official-final-private from the leaderboard API (source-global-wheat-official-leaderboard-api); team names and members come from the same response. Scores are split-labeled; the write-up/README/TL;DR figures (0.7629/0.7096 old-testset ensemble, ~0.753 baseline, 0.766/0.7752/0.7700/0.7747 public figures) are context scores with their own claim provenance, never presented as final private performance. [claim:leaderboard-01] [claim:comparability-01]

The three systems agree on EfficientDet-family detectors (the second and ninth-place teams also evaluated two-stage and MMDetection alternatives), heavy augmentation, multi-scale or mosaic-style input mixing, and WBF box fusion. They disagree on validation (source-stratified folds vs detection-loss split vs undocumented) and on the adaptation mechanism (external data + sequential pseudo rounds vs jigsaw/dual-BN semi-supervision vs test-source pseudo + robustness). [claim:approach-01]

## Decisive techniques and evidence

The comparative weight sits at the domain-shift layer, because the official regional split made train-time distribution assumptions fail on the test set. First place's decisive sequence is documented end-to-end: the 9-model WBF ensemble scored 0.7629/0.7096 on the old testset, and the two pseudo-labeling rounds moved the new-testset figures to 0.7633/0.6787 then 0.7656/0.6897 — the second round's private gain (+0.0110 over Round 1) is the largest documented single-step gain among the reviewed systems, though it is a sequential combined change, not an ablation. [claim:approach-01] Second place's jigsaw and dual-BN contributions are described mechanistically but quantified only as "ablation experiments ... does improve" and local-only gains for extended BN variants — a documented weakness of that account. Fifth place's threshold experiment is the cleanest negative result: a detection threshold of 0.1 scored 0.695 with lower thresholds better privately, but the selection could not be completed, so the team fell back to robustness. The ninth-place team reported the only near-isolated public-LB deltas (pseudo-labeling +0.0109 on DetectoRS, SPIKE +0.0010, jigsaw crops +0.0069, pseudo-sampling tuning +0.0020), all author-reported. Training-side ingredients (mosaic variants, MixUp, Cutout, EMA, multi-scale training) are present in combined systems without isolated ablations across teams. [claim:comparability-01]

## Unsuccessful approaches

Documented attempts only. First place: gradient accumulation "didn't work"; the author ran limited experiments without the external datasets (one no-external-data fold at 0.7403 public). Second place: DetectorRS passed only ~0.72 LB before the move to EfficientDet; D6 with noisy-student/AdvProp backbones did not converge; KNN anchor clustering was worse; the beta mixup was worse; extended BN variants improved locally but not publicly; the FixMatch variant did not fit the GPU; STAC/SplitBatchNorm/Pi-Model/Mean Teacher did not fit the kernel time frame; manual label correction was abandoned after 30 minutes. Fifth place: the detection-threshold turn failed (see above). Ninth place (context): the Wheat Ears Detection Dataset improved CV but not the LB; more than one pseudo round with the same model did not work; scale-aware testing and Rotate90 TTA did not work; the YOLOv5 ensemble was abandoned after the author-reported YOLOv5 disqualification. These are the documented attempts only; the deleted third-place topic and the unread rank-30/34/42 write-ups may document more. [claim:gaps-01]

## Compute and reproducibility

Compute is modest and mostly undocumented. First place reported a Tesla V100 32GB + 2080 Ti 11GB and batch sizes 8 (EfficientDet-d7 768) / 20 (Faster RCNN FPN 1024); total experiment count and GPU hours are unreported. Second place named no GPU model but reported a 16GB VRAM constraint (backbone frozen to fit) and "extremely costly" models. Fifth place reported no hardware; kernel evaluation time limits shaped the design. Code: the first-place repository (MIT, main @ 7ae64ec, pushed 2026-04-19) publishes train/evaluate commands, the warm-up schedule and environment pins (Ubuntu 18.04, CUDA 10.1, cuDNN 7.5.1, Python 3.7.6, nvidia-apex) — its 2026 push state postdates the competition; the second-place write-up's link (liaopeiyuan/TransferDet) is 404, and the registered repository (pgsrv/TransferDet, MIT, master @ caefcb41) self-describes as the OverFeat submission and links the same solution journal, with the identity recorded as an inference; the ninth-place repository (Apache-2.0) corroborates that team's write-up. The fifth-place team planned to publish but no artifact is registered. No reproduction was executed or assessed; competition data was not downloaded; the dataset page gates files behind rule acceptance. [claim:gaps-01]

## Bounded lesson

Under IoU-sweep detection mAP with a cross-region test set, the reviewed sources do not identify a winning validation protocol — they show leaderboard-chasing failed on both sides: the public leader finished fifth privately, the fifth-place team's threshold turn failed ("lower threshold is better in private ... I can not get selection"), and two teams reported validation-LB mismatch. What the top teams shared is test-distribution adaptation and robustness — pseudo-labeling on test data, jigsaw reconstruction, style transfer from test images, heavy augmentation, multi-scale inference, WBF box fusion — without any source ranking these against each other. [claim:lesson-01] The transferable habit: when train and test regions differ, build validation that mimics the test distribution and adapt to the test distribution explicitly; treat public-LB-only tuning and unrepresentative local CV alike as unvalidated. [claim:domain-shift-01]

## Suggested first experiment

On data you are authorized to use: freeze a source-aware split (hold out source groups, and if source labels are recoverable, groups resembling the test regions), train one EfficientDet-family baseline with a heavy augmentation recipe, then change one thing at a time at the adaptation layer — (a) no adaptation, (b) pseudo-labeling on the visible test subset, (c) style-transfer or mosaic augmentation toward the test distribution — keeping the training budget, seed and splits unchanged, and evaluating with detection loss and box-level metrics rather than the public leaderboard. Stop if the adaptations differ within fold-to-fold noise. [claim:experiment-01]

## Transferable lessons and limits

What transfers is the audit procedure and the adaptation-first design: recover each solution's domain-shift handling before comparing scores; check that the local validation slice represents the test distribution before trusting either leaderboard; treat box confidence ordering as part of the metric interface. [claim:lesson-01] What does not transfer: the specific augmentation stacks and fold recipes (tuned against this metric, this data and the kernel budget), the jigsaw reconstruction (presumes this competition's 1024-crop structure), the dual-BN trick (presumes two distinguishable distributions), the SPIKE/Wheat2017 external data (availability and licensing are author-accounted), and all 2020 compute stacks. The metric itself is competition-specific: scores are not comparable to the segmentation Dice/IoU guides or to other detection competitions, and this metric's empty-ground-truth rule is only half-documented (metric-01 limitations). [claim:metric-01]

## Differentiation from the segmentation and image guides

This is the project's first object-detection guide. The repo currently publishes two segmentation evidence maps — SIIM-ACR Pneumothorax Segmentation and TGS Salt Identification Challenge — plus image classification/retrieval guides (SIIM-ISIC Melanoma, Humpback Whale Identification and others); this section differentiates against those, honestly scoped to what exists:

- **Boxes vs masks.** Detection outputs (confidence, x, y, width, height) are evaluated by IoU matching in confidence order with NMS-style post-processing, and combined by Weighted-Boxes-Fusion — a box-level fusion with no direct segmentation analogue. The segmentation guides' UNet-family outputs are pixel masks blended by score averaging or threshold regimes. [claim:metric-01] [claim:submission-01]
- **mAP vs Dice, and the empty conventions.** SIIM-ACR's mean Dice defines empty-vs-empty = 1 (correct empty predictions earn full credit); wheat's official rule instead zeros any prediction on an empty-ground-truth image — the opposite incentive — and leaves the no-prediction-empty-ground-truth case undocumented in the inspected prose. TGS Salt's IoU-sweep MAP (0.5–0.95) shares the metric family with wheat's RSNAObjectDetectionAP (0.5–0.75, step 0.05), so the two detection-relevant guides are comparable in structure but not in score, and their lessons diverge: TGS Salt's bounded lesson was that public-LB-tuned handcrafted post-processing did not transfer privately; wheat's is that public/private inversions plus validation-LB mismatch made leaderboard-chasing unreliable on both sides, with test-distribution adaptation as the shared top-team behavior. [claim:metric-01] [claim:lesson-01]
- **Grouping and shift.** The segmentation guides' splitting concerns masks and folds over images; wheat's splitting concerns image sources and regions (source-stratified folds, source-excluded validation, regional train/test split), making grouped-entities and distribution-shift first-class design axes rather than caveats. [claim:data-01] [claim:domain-shift-01]
- **Pseudo-labeling appears everywhere, with different boundaries.** The classification/retrieval guides (SIIM-ISIC, Humpback) pseudo-label with upsampling rules and CV-boundary caveats; here pseudo-labeling runs against the hidden test set itself under a kernel time budget (first and fifth place) or against jigsaw-style reconstructed distributions (second and ninth place), so its validation boundary is the test set, not a held-out fold. [claim:approach-01]

## Source limitations

- All Kaggle page renders were fetched on 2026-12-07 through the r.jina.ai rendering proxy with ~12s pacing (all HTTP 200 on first attempt); the two Kaggle API endpoints and all GitHub raw/API files were fetched by direct GET/curl. No Wayback snapshot was needed: the overview rendered its full Description/Evaluation/Timeline/Prizes/Code Requirements prose (unlike the SIIM-ACR overview, which required an archived snapshot).
- The rendered leaderboard omitted ranks 1, 2, 5, 13 and 34; the top-standings anchor is the leaderboard API, whose rows match every present rendered row exactly (verified programmatically). The missing rows are a recorded render gap, not resolved.
- The data page render truncates at the "### License" heading; the MIT data-access statement comes from the rules page, and the metadata license label ("Subject to Competition Rules") differs — all three are recorded as they appear.
- The second- and ninth-place write-up renders end after the original post (no author/citation block, no comments); authorship is established by independent bases recorded in each source (self-posted links, repository cross-links, leaderboard-API team members).
- The third-place discussion topic is deleted; only community comments survive, and they are recorded as context, not evidence.
- The second-place write-up's code link (liaopeiyuan/TransferDet) returned HTTP 404; the registered pgsrv/TransferDet identity is an inference from the matching name, the team self-description and the shared journal link.
- Kaggle's /writeups index pages render only a cookie-banner shell through the proxy, so solution-link discovery used the farid curated index (8 candidates for this competition); the rank-30/34/42 links were not fetched and remain leads.
- Author-reported items are labelled as such: the old/new testset distinction, the YOLOv5 disqualification, the SPIKE label noise, the source-separability figures, and all write-up ablation deltas.
- No dataset files were downloaded; exact counts, the empty-image fraction and the per-source distribution are unverified.

## Unresolved questions

- Which domain-shift adaptation actually maximizes private mAP under a shared protocol — sequential test-set pseudo-labeling, jigsaw + dual-BN semi-supervision, test-source pseudo + robustness, or style transfer? No head-to-head exists in the reviewed sources.
- What exactly changed between the "old testset" and "new testset" (author-reported only), and which teams' scores were affected?
- Why was YOLOv5 disqualified (author-reported by the ninth-place team)? Is there an organizer statement?
- Which submission was the ninth-place team's final entry, and why do its stated figures (0.7262/0.7734) differ from the API (0.6741/0.7725)?
- What does the second-place README's "Final Ranking: 3/2245" count, and why does its public figure (0.7700) differ from the API's final (0.7727)?
- What was the third-place (Javu) system — the comments hint at YOLOv3-darknet53 weights, a copied public kernel plus pseudo epochs, and a not-re-run bug claim — now that the topic is deleted?
- How does the metric score an image with no ground truth and no predictions (the inspected prose defines only the false-positive case)?
- Did any top team exploit the ~10 visible test images beyond fifth place's phase 1, and did the hidden-test pseudo-labeling of first place interact with the old/new testset change?

## Sources, gaps, and corrections

Sources registered for this record: the official overview, data page, rules page and rendered leaderboard; the competition metadata API and the leaderboard API; the GWHD dataset paper; the first-, second-, fifth- and ninth-place write-ups; the first-, second- and ninth-place code repositories; and the farid discovery index. The deleted third-place topic render-gap record (`source-global-wheat-3rd-discussion`) is retained as an orphan source record, not linked from this guide's `source_ids`: it documents that the topic was deleted at access time, but because it carries no reviewed content (`content_reviewed: false`) it is not evidence and is deliberately not linked, so it does not block publication. All were inspected live on 2026-12-07 (rendering proxy for Kaggle pages, direct GET for the two Kaggle API endpoints, direct curl/GitHub API for repository files and the arXiv abstract); access status, dated render-state notes and locator notes are recorded per source. Known gaps are collected in [claim:gaps-01]. Contradictions retained without resolution: the ninth-place final figures (write-up 0.7262/0.7734 vs API 0.6741/0.7725); the second-place README ranking/public figures (3/2245, 0.7700 vs API rank 2, 0.7727); the first-place Fold0 Valid AP (write-up 0.709 vs README 0.710); the three deadline figures (August 4 rules/overview vs August 18/19 overview header vs August 19 metadata field). This record is a pre-publication draft in editorial review; the publication flip — status, reviewer receipt, solution statuses, the overlay row in data/competition-editorial.csv and the guide-card published count — is applied by the editorial lead as a mechanical post-approval commit, and this draft ships with no overlay row, no inventory flip and no guide-card count change per the batch-5 ticket.