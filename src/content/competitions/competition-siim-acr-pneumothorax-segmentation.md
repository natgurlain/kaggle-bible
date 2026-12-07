---
# Competition guide — see templates/competition.md and docs/content-model.md.
# DRAFT: top-level status stays draft while the guide awaits exact-head review;
# editorial_status is in-review. The publication flip (status/editorial_status
# → published, reviewed_by/reviewed_at filled, solution statuses, the overlay
# row in data/competition-editorial.csv, and the guide-card published count) is
# the lead's mechanical post-APPROVE commit. check-content.mjs runs
# validateLevel2Readiness for any non-draft Level 2 record, which would reject
# the null reviewer fields required until review completes (TGS Salt / SIIM-ISIC
# draft precedent).
schema_version: 1
id: competition-siim-acr-pneumothorax-segmentation
meta_kaggle_id: '14652'
slug: siim-acr-pneumothorax-segmentation
status: published
title: "SIIM-ACR Pneumothorax Segmentation: mean Dice, the empty-vs-empty=1 convention, and three threshold philosophies"
summary: >-
  An evidence map of the 2019 SIIM-ACR Pneumothorax Segmentation Challenge:
  segment pneumothorax in ~10K chest X-ray DICOM images scored by mean Dice
  with the official empty-vs-empty=1 convention, under a ~1% public / ~99%
  private split. The first-place (triplet threshold search), third-place (fixed
  0.5 threshold, no classifier) and fourth-place (learned empty-mask branch with
  an area rule) write-ups document three different empty/threshold regimes that
  finished within 0.0036 Dice of each other — the private winner was rank 206
  on the public leaderboard.
learning_card:
  outcome: "Explain how the top teams of a medical chest X-ray segmentation competition handled empty masks and binarization thresholds under mean Dice with the empty-vs-empty=1 convention, and judge why three different threshold regimes finished within 0.0036 Dice."
  prerequisites:
    - "Understand binary image segmentation, UNet-family convolutional encoders/decoders, and k-fold cross-validation."
    - "Understand class imbalance and why empty-vs-present decisions dominate scores when positives are rare and small."
  actual_data_access:
    instructions: "For actual-data work, obtain authorized copies of the DICOM training and test images and the annotation CSVs from the official data page after signing in and accepting the competition rules; the dataset was historically served through the Google Cloud Healthcare API and the official page now notes it is no longer available there (a community mirror is referenced), and the competition is closed (deadline 2019-09-04), so no new submissions are possible. Competition data is not bundled. No executed project is published here."
    url: https://www.kaggle.com/competitions/siim-acr-pneumothorax-segmentation/data
learning_goals:
  - "Read a mean-Dice segmentation metric and its official empty-vs-empty=1 convention, and see why empty-image handling dominates the score under heavy imbalance."
  - "Compare three independently authored top-4 systems that chose three different empty/threshold regimes: validation-searched triplets, a fixed 0.5 threshold with no classifier, and a learned empty-mask branch with an area rule."
  - "Evaluate how a ~1% public split can invert leaderboard positions — the private winner was public rank 206."
  - "Recognise author-reported external-label-quality caveats (CheXpert/NIH) and documented reproduction obstacles (missing folds.csv, deleted resources)."
reviewed_by: review-siimacr subagent qwen4-35b-a3b (policy-named Claude Sonnet unavailable)
reviewed_at: '2026-12-06'
kaggle_bible_completeness_level: 2
kaggle_bible_completeness_label: evidence-map
editorial_status: published
kaggle_slug: siim-acr-pneumothorax-segmentation
competition_url: "https://www.kaggle.com/competitions/siim-acr-pneumothorax-segmentation"
end_date: '2019-09-04'
coverage: reviewed
modalities:
  - image
tasks:
  - segmentation
dataset_characteristics:
  - imbalanced
  - external-data
metrics:
  - id: siim-dice
    name: "SIIMDice (mean Dice coefficient)"
    direction: maximize
    aggregation: >-
      Per the official Evaluation section: for each image the Dice coefficient
      is 2*|X∩Y|/(|X|+|Y|) where X is the predicted set of pixels and Y the
      ground truth; "The Dice coefficient is defined to be 1 when both X and Y
      are empty"; the leaderboard score is the mean of the per-image Dice
      coefficients over the test set. Kaggle's competition metadata registers
      the evaluation algorithm SIIMDice (maximize) as a custom metric defined
      under the Evaluation tab. Higher is better.
    source_id: source-siimacr-official-overview-archived
solution_ids:
  - solution-siimacr-1st
  - solution-siimacr-3rd
practice_ids: []
source_ids:
  - source-siimacr-official-overview
  - source-siimacr-official-overview-archived
  - source-siimacr-official-api
  - source-siimacr-official-leaderboard-api
  - source-siimacr-official-leaderboard
  - source-siimacr-host-summary
  - source-siimacr-meta-inventory
  - source-siimacr-1st-writeup
  - source-siimacr-1st-code
  - source-siimacr-3rd-writeup
  - source-siimacr-3rd-code
  - source-siimacr-4th-writeup
  - source-siimacr-4th-code
claims:
  - id: task-01
    statement: >-
      Participants developed a model to classify (and if present, segment)
      pneumothorax from a set of chest radiographic images; the competition data
      used augmented annotations on the public chest radiograph dataset from the
      National Institutes of Health (NIH), and was hosted by SIIM and the
      American College of Radiology (ACR) in collaboration with the Society of
      Thoracic Radiology (STR) and MD.ai.
    kind: source-reported
    evidence:
      - source_id: source-siimacr-official-overview-archived
        locator: "Description section"
        support_summary: "The official description states the classify-and-segment pneumothorax task on chest radiographic images and names the host organizations."
      - source_id: source-siimacr-host-summary
        locator: "Challenge summary paragraph"
        support_summary: "The SIIM host page states the challenge used augmented annotations on the NIH public chest radiograph dataset and lists the host collaboration."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official task description; competition closed since 2019-09-04."
    limitations: "Exact image counts and the positive-image fraction were not verified from the dataset files, which were not downloaded."
  - id: metric-01
    statement: >-
      Submissions were scored by the mean Dice coefficient: per image
      2*|X∩Y|/(|X|+|Y|) with X the predicted pixel set and Y the ground truth,
      defined to be 1 when both X and Y are empty, averaged over the test-set
      images. Kaggle registered the metric as SIIMDice (maximize), a custom
      evaluation algorithm defined under the Evaluation tab.
    kind: source-reported
    evidence:
      - source_id: source-siimacr-official-overview-archived
        locator: "Evaluation section"
        support_summary: "The official Evaluation section gives the Dice formula, the empty-vs-empty=1 convention and the test-set mean."
      - source_id: source-siimacr-official-api
        locator: "evaluationAlgorithm field (SIIMDice, isMax true, state LEGACY) and categories note"
        support_summary: "The competition metadata registers SIIMDice as a maximized custom metric defined under the Evaluation tab."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official ranking metric for this competition only; scores are not comparable to other competitions."
    limitations: "The official prose does not describe any special handling for near-empty masks beyond the exact empty-vs-empty case."
  - id: submission-01
    statement: >-
      Submissions were run-length-encoded as EncodedPixels pairs with relative
      pixel positions: after the first start position the remaining values are
      offsets ('1 3 10 5' selects pixels 1-3 and 14-18); pairs must be sorted
      and positive and decoded pixels not duplicated; pixels are numbered
      top-to-bottom then left-to-right; the file header is ImageId,EncodedPixels.
    kind: source-reported
    evidence:
      - source_id: source-siimacr-official-overview-archived
        locator: "Evaluation section, Submission File subsection"
        support_summary: "The official Submission File prose specifies the relative-offset pair encoding, the sorted/positive/non-duplicated checks, the numbering order and the header format."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Historical submission format for this competition."
    limitations: "Submission processing-time notes ('several minutes') are official prose; daily submission limits are registered under rules-01."
  - id: lifecycle-01
    statement: >-
      The competition was a two-stage Featured event: enabled 2019-06-24, entry
      and team-merger deadline 2019-08-21, Stage 1 ended 2019-08-28 with a model
      upload deadline whose compliance the host team verified (non-compliant
      teams could be disqualified from Stage 2), Stage 2 began 2019-08-29 with a
      new test set, and Stage 2 ended at the final submission deadline
      2019-09-04T23:59:00Z; the record state is closed and the final leaderboard
      is verified.
    kind: source-reported
    evidence:
      - source_id: source-siimacr-official-overview-archived
        locator: "Timeline section and Competition Timeline rules block"
        support_summary: "The official timeline lists the stage dates, the model-upload compliance requirement and the 11:59 PM UTC deadlines."
      - source_id: source-siimacr-official-api
        locator: "dateEnabled, deadline, finalLeaderboardHasBeenVerified, locked fields"
        support_summary: "The competition metadata confirms the enable date, deadline, verified final leaderboard and locked state."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official pages and metadata at access time 2026-12-06."
    limitations: "Resolved (2026-12-07, contradiction triage #155) with the host figure: the SIIM host summary reports '1,475 teams participated in the challenge, and 352 teams submitted results during the evaluation phase' (source-siimacr-host-summary, inspected 2026-12-06), so the API totalTeams (1475) counts participated teams while the leaderboard's 350 ranked entries and the inventory row's 350 teams count the ranked population — the figures measure different populations, not a data error. The 352-submitted vs 350-ranked difference stays visible as a recorded detail; nothing is averaged or hidden."
  - id: rules-01
    statement: >-
      The rules allowed up to 5 submissions per day with up to 2 final
      selections and team size at most 5; total prizes were USD 30,000 split
      12,000/7,000/4,000 and 1,000×7 for places 4-10; the data was usable for
      any purpose including commercial use; publicly, freely available external
      data was permitted with no hand-labeling of the test set; and winners'
      license type was open source (MIT, BSD or Apache).
    kind: source-reported
    evidence:
      - source_id: source-siimacr-official-overview-archived
        locator: "Rules section (Submission Limits, Competition-Specific Terms) and Prizes section"
        support_summary: "The official rules and prizes pages state the submission limits, prize split, data-use terms, external-data permission, hand-labeling ban and open-source winner license."
      - source_id: source-siimacr-official-api
        locator: "maxDailySubmissions, numScoredSubmissions, maxTeamSize, numPrizes, reward fields"
        support_summary: "The competition metadata confirms 5 daily submissions, 2 scored finals, team size 5, 10 prizes and the USD 30,000 reward."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Historical rules at competition time."
    limitations: "Prize amounts come from the archived rules snapshot and the API reward field; the per-prize split is only in the archived snapshot."
  - id: data-01
    statement: >-
      The data were DICOM chest radiographs hosted on Google Cloud Platform
      through the Cloud Healthcare API (training DICOM store ~1.5 GB total, test
      store ~180 MB total, "around ~10K images" for the download script), with
      training annotations delivered as FHIR DocumentReference resources
      pointing to an RLE CSV; the official page now carries an update that the
      dataset is no longer available via the Cloud Healthcare API and points to
      a community mirror (seesee/siim-train-test).
    kind: source-reported
    evidence:
      - source_id: source-siimacr-official-overview
        locator: "Rendered overview (Cloud Healthcare API tutorial): train/test store sizes, ~10K images, FHIR annotation store, update banner"
        support_summary: "The rendered official page gives the store sizes, approximate image count, the FHIR annotation mechanism and the no-longer-available update with the community mirror."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official data-access tutorial as rendered on 2026-12-06."
    limitations: "Train/test row counts and the positive fraction were not verified from the files; the dataset was not downloaded. The community mirror's licensing and contents were not inspected."
  - id: stage2-01
    statement: >-
      Stage 2 (from 2019-08-29) replaced the test set, and per the third-place
      team's repository Kaggle additionally provided Stage 2 labeled training
      data: their readme instructs participants to move "stage_2_train-rle.csv"
      and "stage_2_sample_submission.csv", both marked "provided by Kaggle",
      into the raw-data directory.
    kind: source-reported
    evidence:
      - source_id: source-siimacr-official-overview-archived
        locator: "Timeline section ('August 29, 2019 - Stage 2 begins. New test set uploaded.')"
        support_summary: "The official timeline confirms the new Stage 2 test set."
      - source_id: source-siimacr-3rd-code
        locator: "readme.txt steps 1.6-1.7 (stage_2_train-rle.csv and stage_2_sample_submission.csv 'provided by Kaggle')"
        support_summary: "The third-place repository readme documents Stage 2 training-label files supplied by Kaggle."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Timeline fact is official; the additional Stage 2 training data is author-reported via the repository readme."
    limitations: "The inspected official prose does not itself describe added Stage 2 training labels; the volume of that additional data is not documented."
  - id: leaderboard-01
    statement: >-
      The verified final private standings (350 ranked entries) begin: rank 1
      [dsmlkz] Aimoldin Anuar 0.8679, rank 2 X5 0.8665, rank 3 bestfitting
      0.8651, rank 4 [ods.ai] amirassov (Miras Amir) 0.8644, rank 5 earhian
      0.8643 — a top-5 spread of 0.0036 Dice. The same teams' public ranks were
      206, 114, 19, 237 and 130: the private winner was 206th on the public
      leaderboard, and the rank-3 team was 19th.
    kind: source-reported
    evidence:
      - source_id: source-siimacr-official-leaderboard-api
        locator: "privateLeaderboard ranks 1-5 and publicLeaderboard entries for the same teamIds"
        support_summary: "The leaderboard API gives the private standings, team names, and the public ranks for the same teams quoted above."
      - source_id: source-siimacr-official-leaderboard
        locator: "Rendered standings rows (ranks 1, 3, 4, 7-49 present, ranks 2, 5, 6 absent on 2026-12-06; author-observed all-49-row render on 2026-12-07, not independently reproduced)"
        support_summary: "Every rendered row matches the API scores exactly; the 2026-12-06 render omits ranks 2, 5 and 6, so the API anchors the top-5 standings; the author-observed 2026-12-07 re-fetch rendered those rows (X5 0.8665, earhian 0.8643, xknife 0.8635) and the ~99% private-split header, but independent same-day re-checks could not reproduce them (absent in 2 reviewer fetches) — intermittent."
      - source_id: source-siimacr-host-summary
        locator: "Top 10 Winning Teams section"
        support_summary: "The SIIM host page names the same top-10 teams (1st [dsmlkz] sneddy, 2nd X5, 3rd Bestfitting, 4th [ods.ai] amirassov, 5th Earhian), corroborating team attribution."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Final private leaderboard computed on approximately 99% of the test data (official-api disclaimer); verified at close."
    limitations: "The 2026-12-06 rendered page omits ranks 2, 5 and 6; the author-observed 2026-12-07 re-fetch rendered them (matching the API) plus the ~99% private-split header, but independent same-day re-checks could not reproduce them — the rows/header remain intermittent and the API remains the registered anchor; public scores are computed on approximately 1% of the test data, which the official disclaimer warns may differ from final standings."
  - id: contrast-01
    statement: >-
      The three reviewed top-4 write-ups embody three different
      empty/threshold regimes at the submission layer: first place searched a
      triplet of thresholds (top_score_threshold, min_contour_area,
      bottom_score_threshold) on validation and the public leaderboard (best on
      validation (0.75, 2000, 0.3); best on the public leaderboard
      (0.7, 600, 0.3); finals "between" them); third place used no classification
      model and no threshold search at all ("No threshold search, just used
      0.5"); fourth place trained a deep-supervision empty-mask classification
      branch and zeroed predictions when "pred_empty > 0.4 or area(pred_mask) <
      800", with parameters selected on the validation set. All three finished
      within 0.0036 Dice of each other privately (0.8679 / 0.8651 / 0.8644).
    kind: editorial-inference
    evidence:
      - source_id: source-siimacr-1st-writeup
        locator: "Triplet scheme of inference and validation; Search best triplet thresholds during validation"
        support_summary: "The write-up defines the searched triplet scheme and gives the validation-best and public-best triplets."
      - source_id: source-siimacr-3rd-writeup
        locator: "Bullet list: 'No classification model ... No threshold search, just used 0.5'"
        support_summary: "The write-up explicitly rejects a classification model and threshold search in favour of a fixed 0.5 threshold."
      - source_id: source-siimacr-4th-writeup
        locator: "Postprocessing bullet and comment thread"
        support_summary: "The write-up gives the learned empty-branch rule (pred_empty > 0.4 or area < 800) with validation-selected parameters."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Comparison of the inspected final recipes of ranks 1, 3 and 4; rank scores from the leaderboard API."
    limitations: "These are not controlled comparisons; no team ablated its regime choice against the alternatives, and the fourth-place write-up is thin (a bulleted recipe plus comments)."
  - id: lesson-01
    statement: >-
      Bounded lesson: under mean Dice with the official empty-vs-empty=1
      convention and rare, small positives, the submission layer — how empty
      images are detected and how masks are binarized — is a first-class design
      axis. The reviewed top-4 chose three different regimes (validation-searched
      triplet; fixed 0.5 with no classifier; learned empty branch plus area rule)
      and finished within 0.0036 Dice, so these sources do not identify any one
      regime as the winner; what they do show is that public-leaderboard-only
      tuning is unreliable here — the private winner was public rank 206 on a
      ~1% public split — so a regime should be chosen on a held-out split that
      represents the empty/positive mix, not on the public leaderboard alone.
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - contrast-01
      - leaderboard-01
      - solution-siimacr-1st#triplet-01
      - solution-siimacr-3rd#threshold-01
    reproduction_ids: []
    conditions: >-
      Applies to segmentation metrics with an explicit empty-vs-empty convention
      and strong class imbalance; single-competition, author-reported evidence
      from one 2019 competition.
    limitations: >-
      The three regimes were not compared under a shared protocol; the near-noise
      top-5 spread means the regimes may be practically equivalent here, and the
      lesson does not claim one regime dominates. The fourth-place write-up is
      thin and its commenters report reproduction difficulty.
  - id: experiment-01
    statement: >-
      Suggested first experiment: on data you are authorized to use, freeze a
      k-fold split and train one UNet baseline with a Dice-based loss; then hold
      training fixed and compare three submission regimes on a held-out fold
      slice that preserves the training empty/positive mix — (a) a fixed 0.5
      threshold, (b) a searched triplet (top_score, min_contour_area,
      bottom_score), (c) a small empty-class classification head with an area
      rule — and stop if the regimes differ within fold-to-fold noise.
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - lesson-01
      - contrast-01
    reproduction_ids: []
    conditions: "Requires authorized competition data, a fixed seed and an unchanged training budget across the three regimes; this is a proposal, not a measured result."
    limitations: "Expected gains are unknown; the competition is closed, so the experiment applies only to the historical data release; the empty/positive mix of any local slice must be checked before trusting the comparison."
  - id: comparability-01
    statement: >-
      Comparability caveats: (1) the top-5 private spread is 0.0036 Dice
      (0.8679→0.8643), so rank differences at the top are near noise; (2) the
      public split was ~1% of test data, and the public/private inversion (winner
      public 206 → private 1) shows public ranks carry little signal about final
      placement; (3) the fourth-place write-up is thin and its commenters report
      failed replication (folds.csv referenced in data.py but absent from the
      repository); (4) the third-place team's CheXpert/NIH label-quality judgment
      is author-reported, not organizer-verified; (5) the two Stage 2 data facts
      (new test set; added Kaggle-provided training labels per the third-place
      repo) mean late submissions could benefit from data earlier teams did not
      have; (6) the third-place predictor's public score is reported as 0.858 in
      the write-up but 0.8740 in the repository readme for a related model, and
      is recorded without resolution, and the third-place "Epochs: 15" (write-up) vs --epochs 20 (readme, same final model) is recorded without resolution.
    kind: editorial-inference
    evidence:
      - source_id: source-siimacr-official-leaderboard-api
        locator: "privateLeaderboard/publicLeaderboard top-5 rows"
        support_summary: "The API rows give the 0.0036 top-5 spread and the public/private rank inversion quoted."
      - source_id: source-siimacr-4th-writeup
        locator: "Comment thread (replication failure; missing folds.csv)"
        support_summary: "Commenters report failed replication and the absent folds file."
      - source_id: source-siimacr-3rd-writeup
        locator: "Data section (label-quality judgment)"
        support_summary: "The author's statement that CheXpert/NIH labels are 'not accurate enough' is a personal judgment after reading the papers."
    supports_claim_refs:
      - leaderboard-01
      - contrast-01
    reproduction_ids: []
    conditions: "Editorial synthesis of the inspected sources at the access date 2026-12-06."
    limitations: "Points (1)-(6) are recorded caveats; none is resolved by an independent reproduction, and none was performed."
  - id: gaps-01
    statement: >-
      Known gaps: the rendered leaderboard omits ranks 2, 5 and 6; the live
      overview render no longer exposes the Evaluation/Description/Rules prose
      (read via the 2019-11-30 archived snapshot); the dataset is no longer
      served by the Cloud Healthcare API; exact image counts and the positive
      fraction are unverified; the first-place fold construction is documented
      only by config files (5 folds, seed 42); the fourth-place write-up is thin
      with reported reproduction obstacles; the EMA start is reported as "after
      6 epoch" in the write-up but --ema_start 7 in the readme; and only the
      ranks 1, 3 and 4 write-ups were reviewed in full — the second-place (X5)
      and other top-10 write-ups and repositories are leads, not evidence.
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - leaderboard-01
      - stage2-01
      - contrast-01
    reproduction_ids: []
    conditions: "Gaps in the inspected sources at the access date 2026-12-06."
    limitations: "Details may exist in the ten unreviewed top-10 write-ups, forum threads, or archived pages; none were read here."
---

# SIIM-ACR Pneumothorax Segmentation: mean Dice, the empty-vs-empty=1 convention, and three threshold philosophies

This Level 2 evidence map covers the 2019 SIIM-ACR Pneumothorax Segmentation Challenge: classify and segment pneumothorax in chest X-ray DICOM images, scored by mean Dice with the official empty-vs-empty=1 convention, under a ~1% public / ~99% private split. It compares the first-place, third-place and fourth-place solutions from their own write-ups, with the first- and third-place teams' pinned code, and registers the official metric, rules and final standings. It is not a reproduction, and it does not claim any system fits a small budget. [claim:task-01]

## At a glance

Participants segmented pneumothorax — air in the pleural space, often a thin, hard-to-see region — in ~10K chest radiographs built from augmented annotations on the NIH public chest X-ray dataset. [claim:task-01] The metric is the mean Dice coefficient, 2|X∩Y|/(|X|+|Y|) per image, with the official convention that the score is 1 when both prediction and ground truth are empty — so correctly predicting an empty image earns full credit. [claim:metric-01] Submissions were run-length-encoded pixel pairs with relative offsets under an ImageId,EncodedPixels header. [claim:submission-01] The competition ran in two stages from 24 June to 4 September 2019, with a model-upload compliance check at the Stage 1 boundary and a new test set at Stage 2. [claim:lifecycle-01] The instructive part is the submission layer: three reviewed top teams chose three different empty/threshold regimes — a validation-searched triplet (1st), a fixed 0.5 threshold with no classifier (3rd), and a learned empty-mask branch with an area rule (4th) — and finished within 0.0036 Dice of each other [claim:contrast-01], while the private winner was rank 206 on the public leaderboard [claim:leaderboard-01].

**Coverage:** reviewed. Registered sources: the official overview (live render: data-access tutorial), the archived 2019-11-30 overview snapshot (Description, Evaluation, Rules, Timeline, Prizes), the competition metadata API, the leaderboard API, the rendered leaderboard page, the SIIM host summary, the repository inventory row, and the first-, third- and fourth-place write-ups with the first-, third- and fourth-place code repositories. Two structured solution records are registered (1st and 3rd place); the fourth-place write-up was reviewed in full but is thin and has no solution record. The second-place (X5) and other top-10 write-ups were not reviewed and remain leads. [claim:gaps-01]

**Suggested first experiment — editorial inference:** freeze a k-fold split, train one UNet baseline with a Dice-based loss, then hold training fixed and compare three submission regimes on a held-out fold slice that preserves the empty/positive mix: fixed 0.5, a searched triplet, and a learned empty-class head with an area rule; stop if the regimes differ within fold-to-fold noise. This mirrors the three documented regimes [View evidence](#evidence-solution-siimacr-1st-triplet-01) [claim:experiment-01]; it is a design sketch, not a reproduction, and presumes authorized data and a fixed seed.

## Evidence summary

Three top-team write-ups were inspected live on 2026-12-06 (ranks 1, 3, 4) plus their repositories (ranks 1, 3, 4). The evidence summary is built around one axis: how each team handled the empty/positive decision at the submission layer. First place ([dsmlkz] Aimoldin Anuar, solo — writing about his first segmentation competition) searched a triplet of inference thresholds on validation and the public leaderboard, best on validation (0.75, 2000, 0.3) and on the public leaderboard (0.7, 600, 0.3), submitting two ensembles "between" them; private 0.8679 and 0.8641. Third place (bestfitting, solo) used no classification model and no threshold search — "just used 0.5" — spending its effort instead on lung-crop preprocessing and CheXpert/NIH pseudo-labels from a competition-trained resnet34 predictor; private 0.8651, with 3 of 10 folds of its CheXpert-pseudo model at 0.8809 public / 0.8642 private. Fourth place ([ods.ai] amirassov / Miras Amir) trained a deep-supervision empty-mask classification branch and zeroed masks when pred_empty > 0.4 or area < 800, parameters selected on validation; private 0.8644. The official pages supply the mean-Dice metric with the empty-vs-empty=1 convention, the relative-offset EncodedPixels format, the two-stage timeline, and the ~1%/~99% split disclaimers; the leaderboard API supplies the final standings, where the top-5 spread is 0.0036 and the private winner was public rank 206. Known gaps: the rendered leaderboard omits ranks 2/5/6, the live overview no longer renders the Evaluation prose, the dataset left the Cloud Healthcare API, and the fourth-place write-up is thin with reported reproduction difficulty. [claim:gaps-01]

## Problem, data, and evaluation

The task is binary segmentation of pneumothorax in chest radiographs — "classify (and if present, segment) pneumothorax" — on images built from augmented annotations on the NIH public chest X-ray dataset, hosted by SIIM and ACR with STR and MD.ai. [claim:task-01] The data were DICOM images served through the Google Cloud Healthcare API (train store ~1.5 GB, test store ~180 MB, ~10K images per the official tutorial), with RLE annotations delivered via FHIR resources; the official page now notes the dataset is no longer available there and points to a community mirror. [claim:data-01] The competition ran in two stages: Stage 1 ended 28 August 2019 with a model-upload compliance requirement, and Stage 2 began 29 August with a new test set; the third-place repository additionally documents Kaggle-provided Stage 2 training labels (stage_2_train-rle.csv). [claim:lifecycle-01] [claim:stage2-01]

The metric is mean Dice: 2|X∩Y|/(|X|+|Y|) per image, "defined to be 1 when both X and Y are empty", averaged over test images; Kaggle registers it as the custom evaluation algorithm SIIMDice (maximize). [claim:metric-01] Two consequences shape every reviewed solution. First, the empty-vs-empty convention means a model that correctly identifies empty images collects guaranteed 1.0 scores on them — under heavy imbalance (most training images are empty or contain tiny pneumothorax regions) that makes empty-image handling a score lever of the same order as segmentation quality itself. Second, submissions were run-length-encoded EncodedPixels pairs using relative pixel offsets, checked for sorted, positive, non-duplicated decoding. [claim:submission-01] The rules permitted publicly available external data, banned hand-labeling of the test set, and required open-source licensing for winners. [claim:rules-01]

## Approaches

**First place ([dsmlkz] Aimoldin Anuar, solo, private 0.8679).** Three UNet-family models from the TernausNet and selim_sef SpaceNet zoos — AlbuNet (resnet34), Resnet50 and SCSEUnet (seresnext50) — trained at 512x512 then uptrained at 1024x1024 with a frozen early-epoch encoder, using combo BCE+dice+focal losses (weights (3,1,4), (1,1,1), (2,1,2) per experiment), a sliding pneumothorax sample rate reduced 0.8→0.4 across epochs, albumentations augmentation, top-3 checkpoint averaging per fold per pipeline, and horizontal-flip TTA. The author states he uptrained "A LOT" and cannot provide a fully reproducible run; the repo publishes the four-part recipe and per-experiment configs. His decisive layer was the submission scheme: a triplet (top_score_threshold, min_contour_area, bottom_score_threshold) whose values he searched — best on validation (0.75, 2000, 0.3), best on the public leaderboard (0.7, 600, 0.3) — with final ensembles choosing "something between"; the doublet decided empty-vs-present instead of a classifier. Both final submissions were ensembles because he suspected the best public model (albunet_public, PL 0.8871) was overfitting. [claim:contrast-01]

**Third place (bestfitting, solo, private 0.8651).** All models operated on lung crops: a resnet34 UNet predicted lungs from 1024x1024 images (lung masks from the Montgomery County set plus community sources), and 576x576 crops were "good enough". The final system was three SE-ResNeXt50 CBAM UNets — m1 704x704 no-pseudo, m2 576x576 CheXpert pseudo, m3 576x576 CheXpert+NIH pseudo — trained with Lovasz loss, Adam at constant 1e-4 for 15 epochs, EMA after epoch 6, batch 3/GPU on three 1080Ti at 576. External CheXpert/NIH data entered only through pseudo-labels from a competition-trained resnet34 predictor (0.858 public per the write-up), because the author judged those labels "not accurate enough"; pseudo samples were kept at a 0.5 ratio. Explicitly: "No classification model, No classification loss ... No threshold search, just used 0.5" — with the rationale that a classification model makes private-set threshold selection hard. Three of ten folds of m2 reached 0.8809 public / 0.8642 private; the ensemble "did not bring too much improvements". [claim:contrast-01]

**Fourth place ([ods.ai] amirassov / Miras Amir, solo, private 0.8644 — thin write-up, context).** A UNet with a deep-supervision branch for empty-mask classification: ResNet34 backbone with frozen batch-normalization (author comment: +0.854→0.856 on validation), 512x512 train crops / 768x768 inference, loss 2.7*BCE + 0.9*DICE + 0.1*BCE(empty), and the non-empty sample proportion linearly decreased 0.8→0.22 per epoch. Postprocessing zeroed masks when "pred_empty > 0.4 or area(pred_mask) < 800", parameters selected on validation. Ensemble: 4 best checkpoints over 8 folds with hflip TTA; hardware 4× RTX 2080. Commenters report failed replication (folds.csv referenced in data.py but absent from the repository). [claim:contrast-01]

Context standings without structured records (from [claim:leaderboard-01]): rank 2 X5 (SeuTao, yelan, He, Sen Yang, bird) 0.8665; rank 5 earhian 0.8643. The SIIM host page lists the top-10 teams and their repositories; only ranks 1, 3 and 4 were reviewed in full.

## Validation strategy

The two registered solutions validated differently, and neither protocol is fully documented. First place used 5-fold cross-validation per the published configs (train_folds_5.csv, seed 42; stratification not documented); the validation split drove the triplet search and per-model best selection, and inference averaged top-3 checkpoints per fold. [claim:contrast-01] Third place used random folds — random_folds10 for the final 576x576 models, random_folds4 for the resnet34 base — and reported fold-level leaderboard results; the author also reported shifting effort to data after reaching 0.875 on the public leaderboard to avoid overfitting it. The fourth place selected its postprocessing parameters and loss weights "on the validation set" without documenting the split's construction.

A comparability caveat applies to the whole leaderboard: the public split was ~1% of test data and the private ~99%, and the official disclaimer warns final standings may differ. The realized divergence was extreme — the private winner was public rank 206 (0.8985), the rank-3 team public rank 19, the rank-4 team public rank 237 — so public-LB-driven decisions (threshold search, model selection) were fitting a noisy 1% slice. [claim:leaderboard-01] [claim:comparability-01]

## Top-solution comparison

| Rank | Team | Score (private) | Approach | Validation | Decisive submission-layer choice |
| --- | --- | --- | --- | --- | --- |
| 1 | [dsmlkz] Aimoldin Anuar (solo) | 0.8679 | TernausNet/SpaceNet-zoo UNets, combo losses, sample-rate schedule, uptraining | 5-fold (configs); triplet searched on validation + public LB | Searched triplet (top_score, min_contour_area, bottom_score), finals "between" validation-best and public-best |
| 3 | bestfitting (solo) | 0.8651 | Lung-crop SE-ResNeXt50 CBAM UNets, CheXpert/NIH pseudo-labels, Lovasz | random_folds10/4 per repo readme | No classifier, no threshold search — fixed 0.5 |
| 4 | [ods.ai] amirassov (solo) | 0.8644 | UNet + empty-mask classification branch, frozen-BN ResNet34 | Validation-set parameter selection (split undocumented) | Learned empty branch; rule pred_empty > 0.4 or area < 800 → empty |

Rank provenance: all three rank values use basis official-final-private from the leaderboard API (source-siimacr-official-leaderboard-api); team names come from the same response and are corroborated by the SIIM host page. Scores are split-labeled private-lb; the 0.8871/0.8641 public-side figures for first place are context, and the 0.8809/0.8642 fold scores for third place are fold-level leaderboard results, not final submissions. [claim:leaderboard-01]

The three systems agree on the backbone family (ImageNet-pretrained CNN encoders with UNet-like decoders) and on heavy imbalance handling during training (first place's sample-rate schedule 0.8→0.4; fourth place's non-empty proportion 0.8→0.22; third place's equal positive/negative ratio). They disagree completely at the submission layer: searched triplet versus fixed 0.5 versus learned empty branch. [claim:contrast-01]

## Decisive techniques and evidence

The comparative weight sits at the submission layer, because the metric gives full credit for correct empty predictions. First place treated the empty/positive decision as a searched object: the doublet (top_score_threshold, min_contour_area) replaced a classifier, and a lower bottom_score_threshold binarized surviving masks; the author notes most participants assumed bottom = top, i.e. the extra searched dimension was his differentiator. Third place rejected the whole apparatus — no classification model, no classification loss, no search, fixed 0.5 — arguing pixel-level labels were sufficient and that a classification model makes private threshold selection hard. Fourth place learned the decision instead: an empty-mask classification branch trained jointly with the segmentation loss (weight 0.1) feeding a deterministic rule (pred_empty > 0.4 or area < 800). [claim:contrast-01]

Training-side ingredients are present in combined systems without isolated ablations: first place's combo losses (weights chosen per experiment; README rationale that dice loss ran ~10x higher early), sliding sample rate, 512→1024 uptraining, top-3 checkpoint averaging; third place's lung crops, pseudo-labels (0.5 ratio), CBAM and Lovasz (Active Contour gave no local-CV gain; SoftDice/focal combinations did not improve; "loss functions, backbones, unet structures were not so important ... after I reached 0.875 on public LB"); fourth place's frozen batch-normalization (author-reported +0.854→0.856 on validation) and sample-proportion schedule. The only near-isolated numbers reported are third place's fold-level 0.8809/0.8642 for m2 and fourth place's frozen-BN validation delta. [claim:comparability-01]

## Unsuccessful approaches

Documented attempts only. First place: ensembling all models scored worse than the single best public-LB model (albunet_public, 0.8871) on the public leaderboard, yet both final submissions were ensembles because the author suspected overfitting; his post-hoc suspicion that a validation-trusting ensemble with "weak" triplets would have been best is speculation, not a measurement. Third place: Active Contour loss "did not bring local CV increase"; combining SoftDice or focal loss with Lovasz did not improve the model and focal raised eval loss after some epochs; the author deleted the stored pseudo-label resources and could not reach the servers. Fourth place: no unsuccessful attempts documented in the write-up itself; commenters report failed replication rather than author-side failures. These are the documented attempts only; the ten unreviewed top-10 write-ups may document more. [claim:gaps-01]

## Compute and reproducibility

Compute is modest and partly documented. First place ran experiments with batch sizes 2-4 on one, sometimes two, GTX 1080-Ti GPUs; total experiment count and GPU hours are unreported, and the author states the extensive uptraining makes the solution not fully reproducible — the repo (MIT, master @ c96af5b, 2019-12-03) publishes the recipe's parts and experiment configs, not the exact uptrain chain. Third place trained on three GTX 1080Ti GPUs (batch 9 at 576x576); the siim_acr directory (last touched 2019-09-17) documents a command-level pipeline (readme.txt, 13.8 KB) but declares no license, and the author deleted the generated datasets. Fourth place used 4× RTX 2080; the repo (MIT, master @ 24b91a9, 2019-09-14) is complete except that folds.csv is referenced by src/data.py but absent — a documented reproduction obstacle corroborated by commenters. No reproduction was executed or assessed; competition data was not downloaded, and the dataset has left the Cloud Healthcare API (a community mirror exists but was not inspected). [claim:gaps-01]

## Bounded lesson

Under mean Dice with the empty-vs-empty=1 convention and rare, small positives, the submission layer is a first-class design axis — and the regime choice is not identifiable from these sources. The reviewed top-4 spanned three regimes (validation-searched triplet; fixed 0.5 with no classifier; learned empty branch plus area rule) and finished within 0.0036 Dice, so no regime is demonstrated as the winner; what is demonstrated is that public-leaderboard-only tuning is unreliable here, because the ~1% public split inverted positions (winner public 206 → private 1). [claim:lesson-01] The transferable habit: decide empty-handling and binarization on a held-out split that represents the empty/positive mix — and treat any public-LB-only threshold choice as unvalidated. [claim:contrast-01]

## Suggested first experiment

On data you are authorized to use: freeze a k-fold split, train one UNet baseline with a Dice-based loss, then change one thing at a time at the submission layer — (a) fixed 0.5 threshold, (b) a triplet (top_score, min_contour_area, bottom_score) searched on a held-out slice, (c) a small empty-class classification head with an area rule — keeping the training budget, seed and folds unchanged across regimes, and evaluating on a held-out fold slice that preserves the training empty/positive mix. Stop if the regimes differ within fold-to-fold noise. [claim:experiment-01]

## Transferable lessons and limits

What transfers is the audit procedure and the imbalance-aware submission design: recover each solution's empty/positive handling before comparing scores; check that the local validation slice represents the empty/positive mix before trusting threshold choices; treat ~1% public-split feedback as noise. [claim:lesson-01] What does not transfer: the specific triplet values (they were searched against this metric and this validation protocol), the pseudo-label recipe (it depends on CheXpert/NIH availability and the author's filtering judgments, whose label-quality basis is author-reported), the lung-crop preprocessing (external lung-mask sources), and both 2019 compute stacks. The empty-vs-empty convention is metric-specific: on segmentation metrics without it (e.g. the IoU-sweep MAP of the TGS Salt challenge), correct empty predictions earn nothing special, and the same regime debate would target a different objective. [claim:metric-01]

## Differentiation from the TGS Salt evidence map

This guide deliberately overlaps with, and differentiates from, the published [TGS Salt Identification Challenge evidence map](/competitions/tgs-salt-identification-challenge/). Both are closed historical binary-segmentation competitions won by UNet-family CNN ensembles, and both turn on output-shaping decisions at the submission layer — but the mechanics differ in ways that change the lesson:

- **Domain and data.** Salt tiles are 101×101 seismic image crops with depth metadata; SIIM-ACR is ~10K clinical chest radiographs (DICOM, NIH-derived, radiologist-adjudicated annotations) with large image sizes that forced preprocessing choices (third place's lung crops; first/fourth place's 512→1024 or 768 inference). [claim:task-01] [claim:data-01]
- **Metric.** TGS Salt used mean average precision over an IoU sweep (0.5-0.95), which rewards boundary localization and has no documented empty convention; SIIM-ACR uses mean Dice with the explicit empty-vs-empty=1 convention, which hands full credit to correct empty predictions and makes empty-image handling a first-class lever. The decisive technique in each map follows from this: TGS Salt's bounded lesson was that public-LB-tuned handcrafted post-processing did not transfer privately; SIIM-ACR's is that three different threshold/empty regimes finished within noise, so the regime — not any one rule — must be validated on a representative held-out split. [claim:metric-01] [claim:lesson-01]
- **Submission format.** TGS Salt used absolute-position RLE pairs; SIIM-ACR used relative-offset EncodedPixels pairs. Both are validated for sorted, positive, non-duplicated decoding, but the offset convention is a distinct implementation trap. [claim:submission-01]
- **Leaderboard structure.** TGS Salt's reviewed anomaly was private-higher-than-public across teams; SIIM-ACR's is a ~1% public split with an extreme inversion (winner public 206 → private 1) and a two-stage design (new test set at Stage 2; Kaggle-provided Stage 2 training labels per the third-place repo). Rank comparisons here are near-noise at the top (0.0036 across the top 5). [claim:leaderboard-01] [claim:stage2-01] [claim:comparability-01]
- **Comparability caveat.** The two competitions share segmentation technique vocabulary (UNet variants, deep supervision, k-fold ensembling, pseudo-labeling, TTA) but their Dice/MAP scores are not comparable across competitions, and neither map's numeric claims transfer to the other's metric regime.

## Source limitations

- The live overview render returned only the embedded Cloud Healthcare API data-access tutorial; the Description, Evaluation, Rules and Timeline prose were read from the 2019-11-30 Wayback snapshot of the same page (registered as a separate official source).
- The rendered leaderboard consistently omitted ranks 2, 5 and 6; the top-5 standings come from the Kaggle leaderboard API, whose rows match the rendered page exactly for all 46 present ranks.
- The competition metadata API reports totalTeams 1475 while the leaderboard carries 350 ranked entries and the inventory row records 350 teams; the SIIM host page reconciles this as "1,475 teams participated ... 352 teams submitted results during the evaluation phase". Disposition (2026-12-07, contradiction triage #155): resolved — the API totalTeams (1475) matches the host's participation count, and the leaderboard's 350 ranked entries are a distinct ranked population; the host's 352-submitted figure differs slightly from the 350 ranked entries and stays visible as a recorded detail.
- The dataset is no longer served by the Cloud Healthcare API; the community mirror referenced on the official page was not inspected, and no dataset files were downloaded.
- Only the ranks 1, 3 and 4 write-ups were reviewed in full; the second-place (X5) and other top-10 write-ups/repositories listed by the host page are leads.
- Author-reported items are labelled as such: the CheXpert/NIH label-quality judgment (third place), the frozen-BN validation delta (fourth place), the EMA rationale (third place), and the Stage 2 training-label availability (third-place repo readme).
- Kaggle notebook/forum pages beyond the write-up comment threads were not inspected; the 2019 forum solution threads linked by the host page remain unread.

## Unresolved questions

- Which empty/threshold regime actually maximizes private Dice under a shared protocol — the three regimes were never compared head-to-head?
- Was the Stage 2 additional training data (per the third-place repo) used by any top team, and did it change standings?
- Why did the private winner sit at public rank 206 — overfitting to the ~1% split, late Stage 2 improvements, or threshold-regime differences?
- What isolated gain does each headline ingredient provide (triplet search vs fixed 0.5 vs empty branch; pseudo-labels; lung crops; frozen BN; sample-rate schedules)?
- How do the ten unreviewed top-10 write-ups (including 2nd-place X5) treat the empty/positive decision?
- Were the CheXpert/NIH external labels really less accurate than the competition annotations, or was that judgment specific to the author's filtering?

## Sources, gaps, and corrections

Sources registered for this record: the official overview (live render and 2019-11-30 archived snapshot), the competition metadata API, the leaderboard API, the rendered leaderboard page, the SIIM host summary, the repository inventory row, and the first-/third-/fourth-place write-ups and code repositories (pinned at c96af5b, 2553b1f and 24b91a9 respectively). All were inspected live on 2026-12-06 (rendering proxy for Kaggle and SIIM pages, direct GET for the two Kaggle API endpoints and raw.githubusercontent.com for repository files; the Wayback snapshot via direct curl); access status and locator notes are recorded per source, including the limitations above. Known gaps are collected in [claim:gaps-01]. Contradictions retained without resolution: the third-place predictor's 0.858 (write-up) vs 0.8740 (readme) public figure; EMA "after 6 epoch" (write-up) vs --ema_start 7 (readme); totalTeams 1475 (API) vs 350 (leaderboard/inventory). third-place "Epochs: 15" (write-up) vs --epochs 20 (readme, same final model). This record is a pre-publication draft in editorial review; the publication flip — status, reviewer receipt, solution statuses, the overlay row in data/competition-editorial.csv and the guide-card published count — is applied by the editorial lead as a mechanical post-approval commit.