---
# Competition guide — see templates/competition.md and docs/content-model.md.
# DRAFT: authored by the author-happywhale subagent on 2026-12-06 from live
# source inspection. Status stays draft until the lead's mechanical post-APPROVE
# flip (status/editorial_status -> published, reviewer fields filled, solutions
# -> published) per docs/editorial-workflow.md; validateLevel2Readiness runs
# whenever status != draft and requires a named independent reviewer, so an
# "in-review" record with null receipts would fail the content gates.
schema_version: 1
id: competition-happy-whale-and-dolphin
slug: happy-whale-and-dolphin
status: published
title: "Happywhale - Whale and Dolphin Identification: multi-species open-set photo-ID where pseudo-labeling rounds and new_individual decision rules decided the top"
summary: >-
  An evidence map of the Happywhale 2022 competition, the multi-species
  successor to Humpback Whale Identification: identify individual whales and
  dolphins from images under MAP@5, with up to 5 labels per image and a
  new_individual class for animals absent from training. All reviewed top
  teams converged on ArcFace-style metric-learning retrieval over community
  bounding-box crops, but they separated on late-stage pseudo-labeling depth
  (second place called it "the key"; first place's two late-competition rounds (day-before-deadline and final day) moved
  private 0.85959 -> 0.87579), on the open-set new_individual decision rule
  (fixed 0.5 cosine threshold vs 0.165 first-prediction ratio vs
  species-specific thresholds), and on ensemble scale (~50 models vs 4 vs 12).
  Verified final private scores are tight (0.87579 / 0.87262 / 0.86517 for
  ranks 1, 2, 4), so adjacent-rank gaps cannot be read as model-quality
  differences.
learning_card:
  outcome: "Explain how the top Happywhale teams converged on ArcFace metric-learning retrieval while separating on pseudo-labeling depth, bbox-crop sources, and new_individual decision rules — and why the humpback-era flip-as-distinct-IDs trick did not transfer."
  prerequisites:
    - "Understand image retrieval with embeddings and cosine similarity, metric-learning losses such as ArcFace, and open-set rejection classes."
  actual_data_access:
    instructions: "For actual-data work, obtain authorized train_images/test_images and CSV labels from the official data page. Sign-in and competition-rule acceptance are required; the data page gates the files behind rule acceptance. Competition data is not bundled. No executed project is published here."
    url: https://www.kaggle.com/competitions/happy-whale-and-dolphin/data
reviewed_by: review-happywhale subagent qwen4-35b-a3b (policy-named Claude Sonnet unavailable)
reviewed_at: '2026-12-06'
meta_kaggle_id: "22962"
kaggle_bible_completeness_level: 2
kaggle_bible_completeness_label: evidence-map
editorial_status: published
kaggle_slug: happy-whale-and-dolphin
competition_url: "https://www.kaggle.com/competitions/happy-whale-and-dolphin"
end_date: "2022-04-18"
coverage: reviewed
modalities:
  - image
tasks:
  - retrieval
dataset_characteristics:
  - grouped-entities
  - high-cardinality
  - imbalanced
  - external-data
metrics:
  - id: map-at-5
    name: "Mean Average Precision @ 5 (MAP@5)"
    direction: maximize
    aggregation: >-
      Per the official Evaluation prose: for each test image, predicted labels
      are ranked; average precision is computed at cutoffs up to 5 predicted
      labels, then averaged over all images (U). Once a correct label has been
      scored for an observation, further predictions of that same label are
      skipped (dedup rule). The official metric tag renders as the generic
      "MAP@{K}" while the Evaluation prose names MAP@5 specifically; the prose
      is treated as the metric definition. Winners were determined by
      private-leaderboard ranking of selected submissions.
    source_id: source-happywhale-official-overview
learning_goals:
  - "Treat late-stage pseudo-labeling rounds as a first-class lever: track per-round LB progression and decide when the deadline stops you."
  - "Design the open-set new_individual decision rule (similarity threshold, prediction-ratio prior, species-specific thresholds) as part of the model, and tune it on validation that mimics the test prior."
  - "Compare bbox-crop pipelines (community annotations vs a self-trained detector vs both) before committing compute."
  - "Check whether humpback-era tricks (flip-as-distinct-IDs, humpback-data pretraining) transfer before reusing them in a new photo-ID task."
  - "Separate decision-procedure and ensemble-scale differences when comparing tightly packed leaderboard scores."
solution_ids:
  - solution-happywhale-1st
  - solution-happywhale-4th
practice_ids: []
source_ids:
  - source-happywhale-official-overview
  - source-happywhale-official-data
  - source-happywhale-official-rules
  - source-happywhale-official-leaderboard
  - source-happywhale-official-recap
  - source-happywhale-1st-writeup
  - source-happywhale-1st-code-knshnb
  - source-happywhale-1st-code-charmq
  - source-happywhale-2nd-writeup
  - source-happywhale-3rd-writeup-part
  - source-happywhale-3rd-writeup-total
  - source-happywhale-3rd-writeup-supplement
  - source-happywhale-4th-writeup
  - source-happywhale-community-fullbody-jpbremer
  - source-happywhale-community-bbox-awsaf49
claims:
  - id: task-01
    statement: >-
      The competition asked participants to identify individual whales and
      dolphins from photos (photo-ID): each test image could receive up to 5
      individual_id labels (space-separated in one predictions field), and
      individuals present in the test set but not seen in the training data
      had to be predicted as new_individual. Test images carry no species
      information. The dataset spans over 15,000 unique individual marine
      mammals from 30 different species collected from 28 different research
      organizations, with the description directing attention to dorsal fins
      and lateral body views.
    kind: source-reported
    evidence:
      - source_id: source-happywhale-official-overview
        locator: "Description; Submission File"
        support_summary: "The overview describes photo-ID of individual whales and dolphins by natural markings, the multi-species dataset from 28 research institutions, and the submission format (up to 5 individual_id labels per image, space-separated; new_individual for individuals not seen in training)."
      - source_id: source-happywhale-official-data
        locator: "Dataset Description; Files"
        support_summary: "The data page states over 15,000 unique individuals from 30 species from 28 research organizations, that train.csv provides species and individual_id per training image, and that test data has no species information and expects new_individual for unobserved individuals."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Closed competition ended 2022-04-18; format as documented at inspection."
    limitations: "The overview's '28 research institutions' figure and the data page's '28 different research organizations' agree; the species count (30) appears only on the data page."
  - id: metric-01
    statement: >-
      Submissions were evaluated on MAP@5 (maximize): per-image average
      precision over up to 5 predicted labels, averaged over test images, with
      the dedup rule that once a correct label is scored for an observation,
      further predictions of that label are skipped.
    kind: source-reported
    evidence:
      - source_id: source-happywhale-official-overview
        locator: "Evaluation"
        support_summary: "The Evaluation section gives the MAP@5 formula (U images, precision at cutoff k, rel indicator) with the per-observation dedup rule and the worked examples [A,B,C,D,E], [A,A,A,A,A], [A,B,A,C,A]."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Metric tag on the same page renders as generic 'MAP@{K}'; the Evaluation prose names MAP@5."
    limitations: ""
  - id: data-01
    statement: >-
      The official training set provides train_images/ and train.csv with
      species and individual_id per image; the data page reports over 15,000
      unique individuals, 30 species, and 28 research organizations, and notes
      data-quality issues were minimized but acknowledged. The download set is
      train_images/, train.csv, test_images/, and sample_submission.csv (2.4
      MB); the Data Explorer reported 62.06 GB across 79.0k files, gated behind
      acceptance of the competition rules. The data page explicitly frames the
      competition as expanding the previous HappyWhale humpback-whale
      identification task.
    kind: source-reported
    evidence:
      - source_id: source-happywhale-official-data
        locator: "Dataset Description; Files; Data Explorer"
        support_summary: "The data page lists the four dataset components, the 15,000+/30/28 figures, the data-quality note, the 62.06 GB / 79.0k files Explorer figures behind the rules gate, and the humpback-lineage sentence."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "As rendered at inspection on 2026-12-06; no dataset was downloaded."
    limitations: "The Metadata License section rendered without a visible value (same behavior as the Humpback data page)."
  - id: timeline-01
    statement: >-
      The competition ran from February 1, 2022 to the April 18, 2022 final
      submission deadline (11:59 PM UTC), with entry and team-merger deadlines
      on April 11, 2022. Total prizes were $25,000 ($12,000 first, $8,000
      second, $5,000 third). It was a Kaggle-hosted Research Prediction
      Competition sponsored by Happywhale (sponsor of record: Animal.us, dba
      HappyWhale), cited as Ted Cheeseman, Ken Southerland, Walter Reade, and
      Addison Howard (2022). Overview widgets at inspection reported 10,596
      entrants, 2,070 participants, 1,588 teams, and 39,284 submissions; the
      host's finalized recap adds 10,708 individuals joining, 83 countries,
      350 first-time competitors, and that the winning submission was made
      with 56 seconds to spare.
    kind: source-reported
    evidence:
      - source_id: source-happywhale-official-overview
        locator: "Timeline; Prizes; Citation; participation widgets"
        support_summary: "The overview lists the timeline, the three prize tiers totaling $25,000, the citation, host attribution, and the participation counts."
      - source_id: source-happywhale-official-rules
        locator: "Competition-Specific Terms"
        support_summary: "The rules page confirms the $25,000 total prize split and names the sponsor Animal.us (dba HappyWhale)."
      - source_id: source-happywhale-official-recap
        locator: "Recap post body"
        support_summary: "The host recap states 10,708 joiners, 83 countries, 350 first competitions, the 2 new Grandmasters and 10 new Masters, and the 56-seconds-to-spare winning submission."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Participation counts are widgets/post text captured at inspection; the competition is closed with a 'Late Submission' badge on the overview."
    limitations: "The recap's 10,708 joiners differs from the overview widget's 10,596 entrants; both are recorded as rendered."
  - id: rules-01
    statement: >-
      Competition rules set a maximum team size of 5, 5 submissions per day,
      and up to 2 final submissions for judging; winners were determined solely
      by private-leaderboard ranking. Publicly available external data was
      permitted only if equally accessible to all participants at no cost;
      submissions may not use information from hand labeling or human
      prediction of validation or test records; winners were required to
      release their winning submission and source code under an OSI-approved
      license not limiting commercial use. Competition data use was limited to
      competition, academic, and non-commercial purposes.
    kind: source-reported
    evidence:
      - source_id: source-happywhale-official-rules
        locator: "Team Limits; Submission Limits; Section 5; Section 7.C; Section 9; Section A.1; DATA ACCESS AND USE"
        support_summary: "The rules page documents all of the listed limits, the external-data public-and-free requirement, the hand-labeling prohibition, private-leaderboard winner determination, and the open-source winner license obligation."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Rules text as rendered at inspection (second fetch after ~12s pacing; the first fetch rendered only navigation)."
    limitations: ""
  - id: final-01
    statement: >-
      The final private leaderboard records rank 1 for Preferred Dolphin at
      0.87579 (105 entries), rank 2 for Rist Whales at 0.87262 (61 entries),
      and rank 4 for All Data Are Ext at 0.86517 (107 entries), each with a
      write-up link. The rank-3 row was absent from both 2026-12-06 leaderboard
      renderings at inspection; the rank-3 team is lafe, confirmed by the "3rd
      in this Competition" badges on its write-up threads and by the host
      recap's curated write-up list (3rd Place part 1, part 2, supplement).
      The pre-authoring briefing's rank-3 score of 0.86974 could not be
      verified live at authoring time; the author-observed 2026-12-07
      re-fetch rendered the rank-3 row (lafe 0.86974, 266 entries), but
      independent same-day re-checks (r.jina.ai, ~12s pacing, retries) could
      not reproduce it — lafe absent in 3 reviewer fetches — so the render
      is intermittent, the value is author-observed, and the rank-3 final
      private score is not independently verified.
    kind: source-reported
    evidence:
      - source_id: source-happywhale-official-leaderboard
        locator: "Final leaderboard rows 1, 2, 4 (rank-3 row missing on 2026-12-06; author-observed present on the 2026-12-07 re-fetch, not independently reproduced)"
        support_summary: "Two identical renderings on 2026-12-06 list ranks 1, 2, 4-49 with scores and entry counts; the list jumps from 2 to 4. The author-observed 2026-12-07 re-fetch rendered rank 3 (lafe 0.86974, 266 entries), but independent same-day re-checks could not reproduce it (absent in 3 reviewer fetches)."
      - source_id: source-happywhale-official-recap
        locator: "Top Solution Write-ups list"
        support_summary: "The host recap lists 3rd Place part 1 (discussion/319789), part 2 (discussion/319896), and supplement (discussion/320191), confirming a 3rd-place team with a multi-thread write-up; the list has no 2nd-place entry although the leaderboard row carries a write-up link."
      - source_id: source-happywhale-3rd-writeup-part
        locator: "Comment badges; citation block"
        support_summary: "Comment-thread comments by librauee and the supplement post by tik_boa carry '3rd in this Competition' badges; the citation block lists lafe, tik_boa, cuteffff, and others as authors."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Final closed-competition standings; the host recap notes the leaderboard was cleaned and some teams disqualified after the competition, which may bear on the missing row."
    limitations: "The rank-3 final private score was unverifiable from the 2026-12-06 renderings; the author-observed 2026-12-07 re-fetch rendered it (lafe 0.86974, 266 entries) but independent same-day re-checks could not reproduce it, so the value is author-observed only and the cause of the earlier absence remains undocumented."
  - id: approach-1st-01
    statement: >-
      First place (Preferred Dolphin: knshnb and charmq) built an ensemble of
      two closely related pipelines on sub-center ArcFace (k=2) with
      Optuna-tuned dynamic margins, explicitly credited to the Google Landmark
      Recognition 2020 3rd-place and landmark-recognition-2021 1st-place
      solutions. Backbones were efficientnet_b5/b6/b7 and efficientnetv2_m/l
      (best single model efficientnet_b7) with GeM pooling p=3, BatchNorm
      before the ArcFace head, and concatenated second-final feature maps.
      Training crops mixed community bounding boxes at
      fullbody:fullbody_charm:backfin:detic:none = 0.60:0.15:0.15:0.05:0.05
      (including the team's own yolov5 fullbody model); the head learning rate
      was 10x the backbone's (AdamW 1.6e-3 warmup-cosine 30 epochs vs Adam
      1e-4 cosine 20 epochs, batch 16-32 on 2-8x V100-32GB). Postprocessing
      blended knn (top-500 cosine nearest neighbors, flip TTA) and raw logits
      at knn_ratio 0.5 (0.8 after pseudo-labeling), and the new_individual
      threshold was set so 0.165 of first predictions are new individuals.
      Two pseudo-labeling rounds produced the final-day jump
      0.88589/0.85959 -> 0.89343/0.87062 -> 0.89680/0.87579, and the final
      submission ensembled around 50 models; the authors' post-competition
      check found a 2-model ensemble scoring 0.89385/0.87336 that "could still
      win first place."
    kind: source-reported
    evidence:
      - source_id: source-happywhale-1st-writeup
        locator: "Overview; Key Points; Dataset; Backbone & Neck; Head; Training; Postprocess; Other; What did not work"
        support_summary: "The write-up documents every element of this statement, including the landmark-competition credits, the mix ratio, the two training schedules, the knn/logit blend, the 0.165 ratio, the three-stage score progression, and the ~50-model ensemble with the 2-model confirmation."
      - source_id: source-happywhale-1st-code-knshnb
        locator: "README.md (Dataset; Reproducing the winning score)"
        support_summary: "The knshnb README documents the bbox CSV layout (fullbody, fullbody_charm, backfin, yolov5), the bundled round-2 pseudo-label CSV, and the two-step train/ensemble reproduction flow."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Historical 2022 competition; the write-up describes knshnb's pipeline as 'slightly better in CV' than charmq's; trick-level deltas are not isolated ablations."
    limitations: "charmq's pipeline is documented only through the training-settings contrast and his repository; no isolated ablation of sub-center k=2 against plain ArcFace is reported."
  - id: approach-2nd-01
    statement: >-
      Second place (Rist Whales) trained tf_efficientnet_l2_ns models (768px,
      ArcFace with adaptive margin, Horizontal flip + RandAugment, SGD,
      CosineDecay with warmup, batch 16/GPU, 20 epochs) on the public jpbremer
      fullbody dataset (yolov5 crops), fine-tuning a few models on a yolox
      variant of the same annotations. The team called pseudo-labeling "the
      key to getting a high score": FC-layer softmax predictions at 0.8
      confidence became training labels, every round retrained from
      imagenet-pretrained weights, and the per-round LB progression ran
      0.846/0.812 -> 0.875/0.849 -> 0.885/0.860 -> 0.889/0.862 -> 0.887/0.863
      -> 0.891/0.870 (yolox fine-tune), with flip testing from round 3.
      Submissions used cosine-similarity top-5 retrieval with a fixed 0.5
      threshold to insert new_individual and no species-specific
      post-processing; the final 4-model efficientnet_l2 ensemble scored
      public 0.897 / private 0.872 (leaderboard row 0.87262). The write-up is
      references-only: no code repository is published.
    kind: source-reported
    evidence:
      - source_id: source-happywhale-2nd-writeup
        locator: "Single model/Dataset; Model/Training Recipe; Pseudo labeling; Make submission; Last ensemble; Performance tips"
        support_summary: "The write-up gives the full training recipe, the 'key' pseudo-labeling statement with the 0.8-confidence FC-softmax rule and the six-row per-round LB table, the fixed 0.5 new_individual cosine threshold, the 4-model ensemble composition and 0.897/0.872 scores, and the gradient-checkpointing/NVIDIA-build throughput tips."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Historical 2022 competition; the round scores are live-competition LB pairs, not isolated ablations; the team explicitly credits the public jpbremer dataset as indispensable ('Without it we could not achieve a high score in a short period of time')."
    limitations: "No code repository exists; team membership beyond takuoko (named in the body) could not be fully verified at authoring time — tascj0's public profile shows 2/1588 with teammates takuok and amanatsu; the author-observed 2026-12-07 render showed the write-up's citation block naming 'takuoko, ishikei, tascj' and the badge date 'Apr 21, 2022', which would confirm the briefing's 'ishikei' item, but independent same-day re-verification was not established."
  - id: approach-3rd-01
    statement: >-
      Third place (lafe) documented its solution across three forum threads
      (part, total, supplement). The total solution built a self-trained
      salient-whale-body YOLOv5 detector pipeline (starting from ~5000
      randomly labeled bodies, with low-confidence re-labeling), then trained
      tf_efficientnet_b6/b7 (768px) and eca_nfnet_l2 (1024px) embedding models
      with GeM pooling, a BNNeck (from the reid-strong-baseline repository),
      and ArcFace (s=30, m=0.3) or AdaFace, motivated by over-fitting
      (train loss very low vs val loss). A small-model trick table guided the
      final combination (mixup + aug8p3 sharpen/gray/CLAHE + BNNeck + GeM +
      frozen backbone BN); fold-LB rows ran 0.784 -> 0.817 (+tricks). Pseudo
      labeling was staged with decreasing similarity thresholds and
      validation-set decontamination (removing high-similarity validation
      images), reaching fold-LB 0.886; the team estimated new_id is 11% of
      training and ~16% of test, and searched thresholds with a 0.15*True +
      0.85*False composition. Ensembling concatenated same-fold embeddings
      (ckpt merge) and merged folds by LB-weighted simple-ensemble (submit
      merge); comments report ~17,000 pseudo labels boosting about 0.03-0.04.
      The part thread used jpbremer's public backfin dataset with effv1-b7 +
      ArcFace/CurricularFace + BNNeck at 512px (cv ~880), trained on Kaggle
      TPU, and concatenated 2 part + 6 body embeddings (8x512 dims) for
      nearest-neighbor retrieval (~0.930 local cv) with Bayesian (Optuna)
      per-block weights. The supplement documents failed post-processing:
      re-rank with segmentation, DBA/neighbor blending, and GNN re-rank.
    kind: source-reported
    evidence:
      - source_id: source-happywhale-3rd-writeup-total
        locator: "Dataset; Models; Augmentation; Tricks; Pseudo-label; Ensemble; Note"
        support_summary: "The total-solution thread documents the detector pipeline, the BNNeck+ArcFace/AdaFace models, the trick table and fold-LB rows, the staged pseudo-labeling with decontamination, the 11%/16% new_id analysis, and the ckpt/submit merge ensemble."
      - source_id: source-happywhale-3rd-writeup-part
        locator: "Brief; Model; Train; Ensemble; Optimize; comment thread"
        support_summary: "The part thread documents the jpbremer backfin dataset use, the two 512px part models (cv ~880), TPU training, the 8x512 embedding-concat ensemble (~0.930 local cv), Bayesian weights, and the ~17,000 pseudo-label / +0.03-0.04 comment."
      - source_id: source-happywhale-3rd-writeup-supplement
        locator: "Post body"
        support_summary: "The supplement lists the failed re-rank/DBA/GNN-re-rank post-processing strategies and the Bayesian-search equivalence observation near 0.880."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Historical 2022 competition; fold-LB and local-cv figures are the team's internal numbers during the competition, not final private scores; the team's final private score was unverifiable at authoring time (missing rank-3 leaderboard row); the author-observed 2026-12-07 re-fetch rendered it (0.86974) but independent same-day re-checks could not reproduce it."
    limitations: "Three threads by one team are not independent sources; the part thread's cv ~880 figures are local cv on backfin-only validation (per comments), not MAP@5 leaderboard scores."
  - id: approach-4th-01
    statement: >-
      Fourth place (All Data Are Ext: boliu0 and haqishen) trained yolov5m at
      512px for 40 epochs seeded from the awsaf49 public bounding-box dataset,
      then ran 9 rounds of low-OOF-confidence inspection and fixing to OOF IoU
      0.93863, expanding predicted boxes by 20% before cropping. The ArcFace
      models used Dynamic Margin ArcFace (introduced by the authors in
      landmark-recognition-2020) on DOLG CNN backbones (christofhenkel's
      landmark-retrieval-2021 contribution), with ConvNext the best backbone;
      sub-center ArcFace and vision transformers did not work here. Two heads
      predicted individual_id and species. Training tuned on 5 folds
      (sacrificing some individual_ids), ensembled 9 folds for pseudo labels,
      then ran 3 pseudo rounds (average single-model public LB 0.855/0.862/
      0.865) ending in a 12-model feature-concatenation ensemble (ConvNext
      B/L/XL, EfficientNet B7, V2L, NFNet-L2; sizes 640-1024). Because final
      models trained on 100% of the data, new_individual thresholds were
      tuned with per-species relative thresholds on CV plus an overall level
      on LB, boosting public LB from 0.882/0.883 to 0.888; test species came
      from a 15-model species-head ensemble.
    kind: source-reported
    evidence:
      - source_id: source-happywhale-4th-writeup
        locator: "TL;DR; Detection; Model; Training steps; Ensemble; new_individual threshold; Things that didn't work"
        support_summary: "The write-up documents every element of this statement, including the 9-round detection loop and IoU figure, the landmark-thread credits, the dual heads, the six-step training schedule with per-round public averages, the 12-model ensemble composition, and the three-step threshold tuning with its public-LB boost."
      - source_id: source-happywhale-community-bbox-awsaf49
        locator: "About Dataset; Data Explorer"
        support_summary: "The linked community dataset page confirms the bbox dataset the detection stage started from (578.42 MB, 643 files), rendering no description and an unknown license."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Historical 2022 competition; the rendered write-up carries no byline or date — authorship is attributed from the discussion index (topic author Bo/boliu0) and the body's teammate mention (@haqishen)."
    limitations: "No code repository is published; no hardware or GPU-hour documentation exists; the team's negative results on sub-center ArcFace contradict the 1st-place team's positive result on the same component family."
  - id: flip-contrast-01
    statement: >-
      The humpback-era flip-as-distinct-IDs trick did not transfer as used in
      2019: the first-place team explicitly rejected treating flipped images
      as different classes because its images come from different angles,
      adopting sub-center ArcFace (k=2) with normal flip augmentation instead;
      the fourth-place team lists "use HFlip to double the number of
      individual_ids, a trick that worked well in previous humpback whale
      competition" among things that didn't work, and also lists pretraining on
      the previous humpback competition's data as a failure; the first-place
      "what did not work" list includes 4-channel inputs with a segmentation
      mask (the humpback first-place technique). Flip still appeared in other
      forms: the second team used flip test-time augmentation from pseudo
      round 3, and the lafe team used HorizontalFlip in its augmentation list.
    kind: source-reported
    evidence:
      - source_id: source-happywhale-1st-writeup
        locator: "Head; What did not work"
        support_summary: "The write-up states the team did not think flip-as-distinct-classes would work because some images are taken from different angles, adapted sub-center ArcFace k=2 with usual flip augmentation, and lists 4-channel mask inputs among failures."
      - source_id: source-happywhale-4th-writeup
        locator: "Things that didn't work"
        support_summary: "The write-up lists HFlip id-doubling (explicitly framed as a humpback winner's trick) and humpback-data pretraining among the failures."
      - source_id: source-happywhale-2nd-writeup
        locator: "Pseudo labeling"
        support_summary: "The write-up states flip testing was used starting from pseudo round 3."
      - source_id: source-happywhale-3rd-writeup-total
        locator: "Augmentation"
        support_summary: "The augmentation list includes A.HorizontalFlip(p=0.5)."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Each team's statement is bounded to its own dataset and pipeline; no controlled cross-team experiment was run."
    limitations: "The sources establish that teams tested and rejected (or repurposed) the humpback trick, not why it failed mechanistically; the 1st team's angle-diversity rationale is its own attribution."
  - id: pseudolabel-01
    statement: >-
      Pseudo-labeling was the most consistently emphasized late-competition
      lever across the reviewed teams, at different depths: the second place
      called it "the key to getting a high score" and ran 5 rounds plus a
      yolox fine-tune (0.8-confidence FC-softmax labels; LB progression
      0.846/0.812 -> 0.891/0.870); the first place ran 2 rounds whose
      final-day application moved the pair 0.88589/0.85959 -> 0.89343/0.87062
      -> 0.89680/0.87579 (the official final score), noting a third round ran
      out of time; the fourth place ran 3 rounds after a 9-fold pseudo ensemble
      (average single-model public LB 0.855/0.862/0.865); the third place used
      staged thresholds with validation decontamination (~17,000 labels,
      reported +0.03-0.04 in comments) and found pseudo labels gave its submit
      merge little improvement (0.001-0.002).
    kind: source-reported
    evidence:
      - source_id: source-happywhale-2nd-writeup
        locator: "Pseudo labeling"
        support_summary: "The write-up's 'key' statement, the 0.8-confidence FC-softmax rule, the per-round LB table, and the imagenet-restart-per-round detail."
      - source_id: source-happywhale-1st-writeup
        locator: "Other"
        support_summary: "The write-up's final-day score progression, the two-round description, and the missed-third-round note."
      - source_id: source-happywhale-4th-writeup
        locator: "Training steps"
        support_summary: "The write-up's 9-fold pseudo ensemble and three-round schedule with per-round public averages."
      - source_id: source-happywhale-3rd-writeup-total
        locator: "Pseudo-label; Note"
        support_summary: "The total thread's staged-threshold pseudo-labeling with validation decontamination and the 0.001-0.002 submit-merge note; the part thread's comments add ~17,000 labels and +0.03-0.04."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Score progressions are live-competition LB pairs under each team's own pipeline; not isolated ablations and not comparable across teams."
    limitations: "Pseudo-label counts/confidence thresholds differ per team (0.8 for second place; unstated for first); leakage boundaries with the scored test set are undocumented in all reviewed sources (model-generated test-image labels are a described practice; the rules prohibit hand-labeling)."
  - id: newindividual-01
    statement: >-
      The open-set new_individual decision was a team-specific tuned component
      in every reviewed solution: first place set a threshold so the ratio of
      new_individual as the first prediction is 0.165; second place used a
      fixed cosine similarity of 0.5 with no species-specific post-processing;
      third place estimated new_id is 11% of training and ~16% of test and
      searched thresholds with a 0.15*True + 0.85*False composition; fourth
      place tuned per-species relative thresholds on CV plus an overall level
      on the live leaderboard (boosting public LB 0.882/0.883 -> 0.888), using
      a 15-model species-head ensemble to predict test species. These are
      tuning parameters bound to each pipeline, not comparable constants.
    kind: source-reported
    evidence:
      - source_id: source-happywhale-1st-writeup
        locator: "Postprocess"
        support_summary: "The 0.165 first-prediction ratio and the submission-trial threshold selection."
      - source_id: source-happywhale-2nd-writeup
        locator: "Make submission"
        support_summary: "The fixed 0.5 cosine threshold and the explicit absence of species-specific post-processing."
      - source_id: source-happywhale-3rd-writeup-total
        locator: "Note; Pseudo-label"
        support_summary: "The 11%/16% new_id analysis and the 0.15*True + 0.85*False threshold-search composition."
      - source_id: source-happywhale-4th-writeup
        locator: "new_individual threshold"
        support_summary: "The three-step species-relative tuning procedure, the 0.882/0.883 -> 0.888 public boost, and the 15-model species-head ensemble."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "All four descriptions are author-reported for their own pipelines; the third place's 16% test prior is an estimate, and the fourth place's tuning used the live leaderboard (selection risk acknowledged by the authors)."
    limitations: "No reviewed source reports a sensitivity sweep around its threshold; the second place's fixed 0.5 shows a tuned constant can win silver without per-species handling."
  - id: external-data-01
    statement: >-
      The reviewed top solutions leaned heavily on community datasets released
      during the competition: the second place used the public jpbremer
      fullbody dataset and annotations as "our main dataset" and stated that
      without it "we could not achieve a high score in a short period of
      time"; the first place thanks jpbremer and phalanx for bbox datasets and
      mixes them with its own yolov5 fullbody crops; the third place's part
      models used jpbremer's public backfin-detection-with-yolov5 notebook
      dataset ("We just use the public one"); the fourth place seeded its
      yolov5m detector from the awsaf49 public bounding-box dataset (whose page
      renders no description and an unknown license). The competition rules
      permitted external data only if publicly available and equally accessible
      to all participants at no cost.
    kind: source-reported
    evidence:
      - source_id: source-happywhale-community-fullbody-jpbremer
        locator: "Thread body; dataset link"
        support_summary: "The release thread documents jpbremer's 3300-image fullbody annotation dataset (fullbodyannotations.csv, yolov5-derived train/test CSVs, cropped image folders) and his earlier backfin-only dataset."
      - source_id: source-happywhale-2nd-writeup
        locator: "Opening thanks; Single model/Dataset"
        support_summary: "The write-up names the jpbremer dataset as the main dataset with the 'could not achieve a high score' statement."
      - source_id: source-happywhale-1st-writeup
        locator: "Dataset"
        support_summary: "The write-up thanks jpbremer and phalanx and describes the mixed-crop training set including backfin and detic boxes."
      - source_id: source-happywhale-3rd-writeup-part
        locator: "Brief; comment thread"
        support_summary: "The part thread states the backfin data comes from jpbremer's public notebook dataset."
      - source_id: source-happywhale-4th-writeup
        locator: "Detection"
        support_summary: "The write-up links the awsaf49 public bounding-box dataset as the detection-label starting point."
      - source_id: source-happywhale-community-bbox-awsaf49
        locator: "About Dataset; License"
        support_summary: "The dataset page renders 'No description available' and License 'Unknown'."
      - source_id: source-happywhale-official-rules
        locator: "Section 7.C External Data"
        support_summary: "The rules require external data to be publicly available and equally accessible at no cost."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Dataset availability and contents as rendered at inspection in 2026; datasets were not downloaded for this guide."
    limitations: "Reproducibility dependency: reproductions must re-derive or fetch equivalent community annotations; phalanx's dataset thread was not independently fetched (attribution taken from the first-place write-up); dataset licenses beyond the awsaf49 page's 'Unknown' were not inspected."
  - id: lineage-01
    statement: >-
      Editorial synthesis: Happywhale is the direct multi-species successor of
      Humpback Whale Identification in the same marine-mammal photo-ID family,
      and its top solutions continued a technique lineage running through the
      Google Landmark competitions. The official data page frames the task as
      expanding the humpback task; the first place credits the dynamic-margin
      sub-center ArcFace recipe to the landmark-recognition-2020 3rd-place and
      landmark-recognition-2021 1st-place solutions; the fourth place (whose
      author boliu0 introduced dynamic-margin ArcFace in landmark-recognition-
      2020 and used christofhenkel's DOLG from landmark-retrieval-2021) says
      the modeling was "heavily influenced by the recent landmarks
      competitions"; and two humpback-era inputs (flip id-doubling, humpback
      data pretraining) are explicitly documented as failures here. The same
      team name "All Data Are Ext" also won SIIM-ISIC Melanoma Classification,
      covered elsewhere in this repository (editorial cross-reference recorded
      in the Sources section).
    kind: editorial-inference
    evidence:
      - source_id: source-happywhale-official-data
        locator: "Dataset Description"
        support_summary: "The data page links the previous humpback competition and states 'This competition expands that task significantly'."
      - source_id: source-happywhale-1st-writeup
        locator: "Overview"
        support_summary: "The write-up credits the sub-center ArcFace with dynamic margins to the two landmark-competition solutions."
      - source_id: source-happywhale-4th-writeup
        locator: "Model; Things that didn't work"
        support_summary: "The write-up states the landmark influence, names its own dynamic-margin ArcFace introduction and christofhenkel's DOLG, and lists the humpback-data pretraining failure."
    supports_claim_refs:
      - "flip-contrast-01"
    reproduction_ids: []
    conditions: "Editorial synthesis of source-reported facts; the family/lineage framing is interpretation, while each cited fact is directly in the sources."
    limitations: "The SIIM-ISIC cross-reference rests on this repository's published solution-siim-isic-1st-place record (authors Bo Liu, Qishen Ha, Gary; team 'All Data Are Ext'), not on an external source fetched here."
  - id: comparability-01
    statement: >-
      Editorial synthesis: the verified final private scores are tight
      (rank 1 0.87579, rank 2 0.87262 and rank 4 0.86517; the rank-3 value
      0.86974 is author-observed on the 2026-12-07 re-fetch but not
      independently verified), and each score embeds a different decision
      procedure and ensemble scale: the first place submitted ~50
      models but its own post-competition check found a 2-model ensemble at
      0.87336 private ("could still win first place"), the second place
      submitted 4 models, and the fourth place 12 models with
      leaderboard-tuned species-specific thresholds. The 0.00317 gap between
      ranks 1 and 2 therefore cannot be read as a model-quality difference,
      and last-day pseudo-label timing materially shaped the final standings.
    kind: editorial-inference
    evidence:
      - source_id: source-happywhale-official-leaderboard
        locator: "Final leaderboard rows 1, 2, 4 (rank 3 author-observed on the 2026-12-07 re-fetch, not independently reproduced)"
        support_summary: "The verified scores and entry counts for the top rows; rank 3 (lafe 0.86974) rendered in the author-observed 2026-12-07 re-fetch but not in independent same-day re-checks."
      - source_id: source-happywhale-1st-writeup
        locator: "Other"
        support_summary: "The ~50-model final ensemble and the 2-model 0.89385/0.87336 post-competition confirmation."
      - source_id: source-happywhale-1st-code-knshnb
        locator: "README.md (Reproducing the winning score)"
        support_summary: "The README's single-model 3rd-place-equivalent and b6+b7 first-place-equivalent claims."
      - source_id: source-happywhale-2nd-writeup
        locator: "Last ensemble"
        support_summary: "The 4-model final ensemble at 0.897/0.872."
      - source_id: source-happywhale-4th-writeup
        locator: "Training steps; Ensemble; new_individual threshold"
        support_summary: "The 12-model ensemble and the leaderboard-tuned threshold stack behind the rank-4 score."
    supports_claim_refs:
      - "final-01"
      - "newindividual-01"
    reproduction_ids: []
    conditions: "Editorial synthesis of source-reported facts; the ranks and scores themselves are verified leaderboard facts (rank 3 was unverifiable at authoring time; the author-observed 2026-12-07 re-fetch rendered the rank-3 row, lafe 0.86974, but independent same-day re-checks could not reproduce it)."
    limitations: "Attributing the rank gaps to ensemble scale and decision rules is inference; no source decomposes any team's score into components."
  - id: gaps-01
    statement: >-
      Known gaps recorded at inspection: the rank-3 leaderboard row was absent
      from both 2026-12-06 renderings and the rank-3 final private score
      (briefing value 0.86974) was unverifiable at authoring time — the
      author-observed 2026-12-07 re-fetch rendered the rank-3 row (lafe 0.86974,
      266 entries), but independent same-day re-checks could not reproduce it,
      so the gap is not independently closed and the row remains intermittent;
      the host recap's curated write-up list omits the 2nd-place write-up that
      the leaderboard row links; the 4th-place write-up renders without a
      byline or date; the briefing's 2nd-place membership item "ishikei"
      could not be verified at authoring time (tascj0's profile shows
      teammates takuok and amanatsu alongside tascj0, and the write-up named
      only takuoko) — the author-observed 2026-12-07 render showed the
      write-up's citation block naming "takuoko, ishikei, tascj" and its
      badge date "Apr 21, 2022", but independent same-day re-verification was
      not established, so these remain author-observed; the phalanx bbox
      dataset thread was not independently fetched; community dataset licenses
      are largely unstated (awsaf49 renders "Unknown"); the second, third, and
      fourth places document no hardware or GPU-hour totals; and the
      briefing's "private ~76%" figure matched no verified rendering (verified
      top scores are ~0.87).
    kind: editorial-inference
    evidence:
      - source_id: source-happywhale-official-leaderboard
        locator: "Full leaderboard rendering (two identical fetches on 2026-12-06; author-observed re-fetch 2026-12-07, not independently reproduced)"
        support_summary: "The 2026-12-06 renderings jump from rank 2 to rank 4 in both fetches; verified top scores are 0.87579/0.87262/0.86517. The author-observed 2026-12-07 re-fetch rendered the rank-3 row (lafe 0.86974, 266 entries), but independent same-day re-checks could not reproduce it (absent in 3 reviewer fetches)."
      - source_id: source-happywhale-official-recap
        locator: "Top Solution Write-ups list"
        support_summary: "The curated list starts at 1st and 3rd with no 2nd-place entry."
      - source_id: source-happywhale-4th-writeup
        locator: "Rendered page header area"
        support_summary: "The rendered write-up shows no byline or posting date; authorship comes from the discussion index."
      - source_id: source-happywhale-2nd-writeup
        locator: "Rendered page; Acknowledge section"
        support_summary: "The 2026-12-06 write-up named only takuoko and rendered no date or full roster; the author-observed 2026-12-07 render showed the citation block naming 'takuoko, ishikei, tascj' and the badge date 'Apr 21, 2022' (not independently re-verified)."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Gaps recorded as of the 2026-12-06 inspection; the author-observed 2026-12-07 render-gap re-fetch rendered the rank-3 row, the 2nd-place byline/date and the 'ishikei' membership item, but independent same-day re-checks could not reproduce them — these gaps are not independently closed; the remaining gaps stand."
    limitations: ""
  - id: lesson-01
    statement: >-
      Bounded lesson: in this open-set multi-species photo-ID task, all
      reviewed top teams converged on ArcFace-style metric-learning retrieval
      over community bbox crops, and the separation came less from backbone
      choice than from late-stage pseudo-labeling rounds and open-set
      new_individual decision tuning — second place called pseudo-labeling
      "the key", first place's two late-competition rounds (day-before-deadline and final day) moved private 0.85959 ->
      0.87579, and fourth place's species-relative thresholds added ~0.005
      public LB. With verified top scores tight (0.87579/0.87262/0.86517) and
      each embedding a different decision rule and ensemble scale, adjacent-
      rank gaps cannot be read as model-quality differences; the first
      place's own 2-model confirmation (0.87336 private) demonstrates the
      point. This lesson is bounded to these solutions and this competition.
    kind: editorial-inference
    evidence:
      - source_id: source-happywhale-2nd-writeup
        locator: "Pseudo labeling"
        support_summary: "The 'key to getting a high score' statement and the round progression to 0.891/0.870."
      - source_id: source-happywhale-1st-writeup
        locator: "Other; Postprocess"
        support_summary: "The final-day progression to 0.89680/0.87579, the ~50-model ensemble, and the 2-model 0.87336 confirmation."
      - source_id: source-happywhale-4th-writeup
        locator: "new_individual threshold"
        support_summary: "The species-relative threshold tuning with the 0.882/0.883 -> 0.888 public boost."
      - source_id: source-happywhale-official-leaderboard
        locator: "Final leaderboard rows 1, 2, 4"
        support_summary: "The tight verified top scores."
    supports_claim_refs:
      - "pseudolabel-01"
      - "newindividual-01"
      - "comparability-01"
    reproduction_ids: []
    conditions: "Editorial synthesis bounded to the four reviewed top teams and this competition; not a general claim about all retrieval or photo-ID tasks."
    limitations: ""
---

## At a glance

Happywhale - Whale and Dolphin Identification (Feb 1 – Apr 18, 2022, closed,
Research Prediction Competition, $25,000) asked participants to identify
individual whales and dolphins from photos [claim:task-01]. The dataset spans
over 15,000 unique individuals across 30 species from 28 research
organizations [claim:data-01], and is explicitly framed by the host as
expanding the 2019 Humpback Whale Identification task [claim:data-01]. Each
test image could receive up to 5 individual_id labels, with `new_individual`
for animals absent from training [claim:task-01]; submissions were scored on
MAP@5 (maximize) with a dedup rule [claim:metric-01], and winners were decided
by private-leaderboard ranking [claim:rules-01].

This evidence map reviews four independently authored top-team sources: first
place Preferred Dolphin (sub-center ArcFace with dynamic margins, ~50-model
ensemble, two final-day pseudo-label rounds; private 0.87579)
[claim:approach-1st-01], second place Rist Whales (efficientnet_l2 with
pseudo-labeling as "the key"; 4-model ensemble; private 0.87262)
[claim:approach-2nd-01], third place lafe (three threads: self-trained body
detector, BNNeck ArcFace, staged pseudo-labeling; rank confirmed by write-up
badges, final score unverifiable) [claim:approach-3rd-01], and fourth place
All Data Are Ext (yolov5 detection with 9 rounds of OOF fixing, DOLG ConvNext
+ dynamic-margin ArcFace, species-specific new_individual thresholds; private
0.86517) [claim:approach-4th-01]. All four converge on ArcFace-style
metric-learning retrieval over community bounding-box crops [claim:lineage-01],
and all four treat the open-set `new_individual` decision as a tuned
component [claim:newindividual-01]. The verified top scores are tight
(0.87579 / 0.87262 / 0.86517), so adjacent-rank gaps are not model-quality
statements [claim:comparability-01].

Coverage: reviewed (four independently authored primary solution sources; two
structured solution records — first and fourth place; second and third place
are evidence-map coverage via their write-ups only).

**Suggested first experiment — editorial inference:** with authorized access
to the official data [claim:data-01], build an identity-grouped split of the
training images, train one small EfficientNet embedding model with an ArcFace
head on community-style full-body crops, and measure MAP@5 on a held-out
identity split; then run exactly one pseudo-labeling round at a 0.8 confidence
threshold [claim:pseudolabel-01] and one new_individual threshold sweep
(e.g., match the 0.11-0.16 new-id range the third place estimated
[claim:newindividual-01]). Stop when the single pseudo round's local MAP@5
gain flattens. This isolates the two levers this guide flags; it does not
claim the 0.87-level scores, which depend on the ensemble and annotation stack
described below [claim:comparability-01].

## Problem, data, and evaluation

The official framing: automate photo-ID so researchers can reduce identification
times by over 99%, matching individuals by natural markings on dorsal fins,
backs, heads, and flanks [claim:task-01]. This is the host's own successor to
the 2019 humpback competition, expanded from one species to 30 and from
~3,000 Ids to over 15,000 individuals [claim:data-01]. Training images carry
`species` and `individual_id`; test images carry no species information, and
individuals unseen in training must be predicted as `new_individual`
[claim:task-01][claim:data-01]. The download set is train_images/, train.csv,
test_images/, and sample_submission.csv; the Data Explorer reported 62.06 GB
across 79.0k files behind the rules-acceptance gate [claim:data-01].

Evaluation is MAP@5 [claim:metric-01]: per-image average precision at cutoffs
up to 5 predicted labels, averaged over images, with the dedup rule (once a
correct label is scored for an observation, further predictions of that label
are skipped). The submission format packs up to 5 space-separated labels into
one `predictions` field per image [claim:task-01]. As in the humpback
competition, the decision procedure interacts with the metric: a wrong or
redundant `new_individual` prediction consumes a scored slot, which is why
every top team tuned it as part of the model [claim:newindividual-01].

Competition facts: ran February 1 to April 18, 2022 (11:59 PM UTC), with entry
and team-merger deadlines on April 11 [claim:timeline-01]. Rules: max team
size 5, 5 submissions/day, up to 2 final submissions, private leaderboard
decides winners, external data allowed only if public and free for all,
hand-labeling of validation/test data prohibited, winners required to release
code under an OSI-approved license [claim:rules-01]. Participation at
inspection: 10,596 entrants, 2,070 participants, 1,588 teams, 39,284
submissions; the host recap adds 83 countries, 350 first-time competitors, and
that the winning submission arrived with 56 seconds to spare [claim:timeline-01].

## Validation strategy

The reviewed teams used no shared validation protocol, and their choices differ
in ways that matter for comparability:

- **First place (solution-happywhale-1st):** single-fold local validation
  checks during development; final models trained on the whole training set,
  so the submitted system has no held-out validation. Dynamic-margin
  hyperparameters were tuned with Optuna on 256x256 efficientnet_b0 images and
  reported to transfer to larger backbones [claim:approach-1st-01]. No CV score
  is reported separately from LB numbers.
- **Second place (evidence-map coverage):** per-round LB pairs during the
  competition (0.846/0.812 up to 0.891/0.870); validation claims are qualitative
  ("RandAugment improved the validation score quite a bit"); no fold structure
  documented [claim:approach-2nd-01].
- **Third place:** fold-based local work (fold0/3fold LB rows in its tables,
  local cv ~0.930 for the part ensemble, backfin-only cv ~880 in comments),
  plus an explicit validation-decontamination step for pseudo labels (removing
  high-similarity validation images so offline scores align with online
  scores) [claim:approach-3rd-01].
- **Fourth place (solution-happywhale-4th):** 5-fold tuning that deliberately
  "sacrificed" some individual_ids so CV was possible, then 9-fold models for
  pseudo labels, then 100%-data final models with NO validation — thresholds
  had to be tuned on the live leaderboard [claim:approach-4th-01].

Only the third place documents a leakage-control step between pseudo labels
and validation [claim:pseudolabel-01]; none of the reviewed sources documents
the leakage boundary between pseudo-labeled test images and the scored test
set [claim:pseudolabel-01]. The folds are not comparable across teams before
any CV-value comparison (the fourth place's "sacrificed ids" folds are
identity-leaky by design for tuning).

## Top-solution comparison

Editorial comparison built from the two structured solution records plus the
second- and third-place write-ups (evidence-map coverage, no structured
records) [claim:final-01]:

| Team (rank) | Paradigm | Model / key techniques | Final private MAP@5 | Validation | Code status |
|---|---|---|---|---|---|
| Preferred Dolphin (1) | Metric-learning retrieval | Sub-center ArcFace k=2 + dynamic margins (Optuna), EffNet-B5-B7/V2-M-L, GeM p=3, bbox-mix crops, knn+logit blend, 2 pseudo rounds, ~50 models [claim:approach-1st-01] | 0.87579 (105 entries) [claim:final-01] | Single-fold local checks; Optuna on 256px [claim:approach-1st-01] | Two repos, no license [claim:approach-1st-01] |
| Rist Whales (2) | Metric-learning retrieval | efficientnet_l2 + ArcFace adaptive margin + RandAugment, 5 pseudo rounds + yolox finetune, fixed 0.5 cosine threshold, 4 models [claim:approach-2nd-01] | 0.87262 (61 entries) [claim:final-01] | Per-round LB pairs only [claim:approach-2nd-01] | No repository (references-only) [claim:approach-2nd-01] |
| lafe (3) | Metric-learning retrieval + part/body ensemble | Self-trained body YOLOv5, BNNeck + ArcFace/AdaFace, effb6/b7 + NFNet-L2, staged pseudo-labels w/ decontamination, 8x512 emb concat [claim:approach-3rd-01] | Not verifiable (rank-3 row missing; briefing 0.86974 deferred) [claim:final-01] | Fold LB rows; backfin-only local cv; decontamination [claim:approach-3rd-01] | Public notebooks referenced; no repo [claim:approach-3rd-01] |
| All Data Are Ext (4) | Metric-learning retrieval | yolov5m + 9-round OOF fixing (IoU 0.93863), dynamic-margin ArcFace + DOLG ConvNext, dual id+species heads, 3 pseudo rounds, 12 models, species-relative thresholds [claim:approach-4th-01] | 0.86517 (107 entries) [claim:final-01] | 5-fold tuning ("sacrificing" ids); then no validation, LB-tuned thresholds [claim:approach-4th-01] | No repository (references-only) [claim:approach-4th-01] |

**Comparability caveat (editorial inference):** the paradigms are the same
family (ArcFace-style embedding retrieval), but the scores are not
model-quality-comparable: ensemble scale differs (~50 vs 4 vs 12 models), the
new_individual decision rules differ (0.165 first-prediction ratio vs fixed
0.5 cosine vs species-relative thresholds), and pseudo-label timing shaped the
final day [claim:comparability-01]. The first place's own post-competition
check — a 2-model ensemble at 0.87336 private that "could still win first
place" — shows the rank 1-2 gap (0.00317) sits inside ensemble-scale variation
[claim:approach-1st-01].

Agreements across the four teams: ArcFace-family metric learning over bbox
crops; community bbox annotations as inputs; multi-round pseudo-labeling;
new_individual as a tuned decision component. Disagreements: sub-center ArcFace
worked for first place but "didn't work" for fourth place; ConvNeXt/DOLG won
for fourth place but ConvNeXt is on first place's "did not work" list; flip
handling differs (see the differentiation section) [claim:flip-contrast-01].
These disagreements are retained unresolved — they are team-specific results on
the same competition [claim:approach-1st-01][claim:approach-4th-01].

## Decisive techniques and evidence

Techniques reported as decisive, separated into per-team stage histories (no
source gives isolated cross-team ablations):

- **Pseudo-labeling rounds (all four teams, most consistently credited):**
  second place: "the key to getting a high score", 0.8-confidence FC-softmax
  labels, 5 rounds + yolox fine-tune, 0.846/0.812 -> 0.891/0.870; first place:
  two rounds, final-day 0.88589/0.85959 -> 0.89343/0.87062 -> 0.89680/0.87579;
  fourth place: 3 rounds after a 9-fold pseudo ensemble (single-model public
  averages 0.855/0.862/0.865); third place: staged thresholds with validation
  decontamination (~17,000 labels, +0.03-0.04 in comments) [claim:pseudolabel-01].
- **Dynamic-margin ArcFace (first and fourth place, lineage-credited):**
  Optuna-tuned margins on a small proxy model (first place); the fourth place
  introduced the technique in landmark-recognition-2020 and credits
  christofhenkel's DOLG from landmark-retrieval-2021 [claim:approach-1st-01]
  [claim:approach-4th-01][claim:lineage-01].
- **Bounding-box crop pipelines (all four):** community fullbody/backfin/detic
  annotations mixed at tuned ratios (first place 0.60:0.15:0.15:0.05:0.05
  including its own yolov5); jpbremer fullbody as second place's main dataset;
  jpbremer backfin notebook data for lafe's part models; awsaf49-seeded yolov5m
  with 9 rounds of OOF fixing for fourth place (IoU 0.93863, +20% expansion)
  [claim:external-data-01][claim:approach-4th-01].
- **Head/backbone configuration (first place):** head LR 10x backbone LR "significantly
  improved performance"; BatchNorm before the ArcFace head; GeM pooling p=3
  instead of GAP; concatenated second-final feature map; efficientnet_b7 best
  single backbone [claim:approach-1st-01].
- **new_individual decision rules (all four, team-specific):** 0.165
  first-prediction ratio (first); fixed 0.5 cosine (second); 0.15*True +
  0.85*False search composition from the 11%/16% priors (third); species-relative
  CV thresholds + LB overall level, +0.005 public (fourth) [claim:newindividual-01].
- **Ensemble mechanics:** knn+logit blending with knn_ratio 0.5 -> 0.8 (first);
  4-model multi-size ensemble (second); ckpt merge (same-fold embedding concat)
  + LB-weighted submit merge, Bayesian per-block weights (third); feature-concat
  before cosine similarity, 12 models across sizes 640-1024 (fourth)
  [claim:approach-1st-01][claim:approach-2nd-01][claim:approach-3rd-01][claim:approach-4th-01].

None of these deltas is an isolated ablation: every number above is a stage or
round progression inside one team's pipeline, so per-technique effects cannot
be transferred as constants [claim:comparability-01].

## Unsuccessful approaches

Documented failures from the reviewed sources:

- **First place:** 4-channel inputs with a segmentation mask (the humpback
  first-place technique), 6-channel dual crops, rectangular inputs such as
  (512, 1024), aspect-ratio-preserving bbox expansion, AdaCos, triplet loss,
  focal loss, learned GeM p, ConvNeXt, Swin Transformer (384 too small), dolg,
  pseudo labels for knn, and cutmix [claim:approach-1st-01].
- **Fourth place:** vision transformers (all underperformed CNNs), reranking
  post-processing, pretraining on the previous humpback competition's data, and
  HFlip id-doubling ("a trick that worked well in previous humpback whale
  competition"); also sub-center ArcFace among the landmark components that
  didn't work here [claim:approach-4th-01].
- **Third place (supplement):** re-rank with GPU acceleration and a
  segmentation strategy, DBA/neighbor blending, and GNN re-rank all "not work";
  Bayesian weight search stopped helping once models reached ~0.880
  [claim:approach-3rd-01].
- **Second place:** no explicit failure list is documented; its write-up is
  procedural [claim:approach-2nd-01].

Cross-team note: reranking failed for both the third and fourth places, while
ConvNeXt and sub-center ArcFace split the first and fourth places in opposite
directions — retain both results as team-specific evidence [claim:flip-contrast-01].

## Differentiation from the Humpback Whale evidence map

This guide overlaps the published Humpback Whale Identification evidence map
(src/content/competitions/competition-humpback-whale-identification.md)
in family (same Happywhale host, marine-mammal photo-ID, ArcFace retrieval
technique lineage) and must be read alongside it, not as a substitute. The
differences the sources support:

1. **Scale and openness of the task.** Humpback was one species with ~3,000+
   Ids and a `new_whale` class; Happywhale expanded to over 15,000 individuals
   across 30 species with a `new_individual` class, and the host's data page
   states the task was expanded significantly [claim:data-01]. The 5-label
   submission format and MAP@5 dedup mechanics are the same family as humpback
   [claim:metric-01].
2. **MAP@5 mechanics are shared; the open-set knob moved.** Humpback's reviewed
   teams tuned a `new_whale` threshold to a 0.276 prior or used all-zero binary
   targets. Here the knob is `new_individual`, and the reviewed teams handled
   it in four different ways: a 0.165 first-prediction ratio, a fixed 0.5
   cosine threshold, an 11%/16%-prior search composition, and per-species
   thresholds — showing the decision rule remained the tuned part of the system
   while becoming more structured (species-conditional) [claim:newindividual-01].
3. **Pseudo-labeling depth is the new differentiator.** In the humpback map,
   pseudo-labels were a minor +0.001 ingredient. Here every reviewed top team
   ran multiple rounds, the second place called it "the key", and the first
   place's final-day rounds produced the winning private score — pseudo-label
   depth and timing became a first-order lever [claim:pseudolabel-01].
4. **The humpback flip trick did not transfer as used.** Humpback's winners
   exploited flip-as-distinct-IDs (+0.006). First place explicitly rejected it
   (images from different angles) in favor of sub-center ArcFace k=2 with
   normal flip augmentation; fourth place documented HFlip id-doubling and
   humpback-data pretraining as failures; flip survived only as TTA/augmentation
   [claim:flip-contrast-01].
5. **Lineage runs through the Landmark competitions.** The dynamic-margin
   ArcFace and DOLG components at the top of this leaderboard came from Google
   Landmark Recognition 2020/2021 write-ups (boliu0's 3rd place; christofhenkel's
   1st place), which is the same technique lineage the humpback map's ArcFace
   retrieval predates; the fourth-place team is literally the introducer of the
   dynamic-margin variant [claim:lineage-01].
6. **Editorial cross-reference (recorded honestly, not claim-backed):** the
   fourth-place team "All Data Are Ext" (boliu0 + haqishen) is the SIIM-ISIC
   Melanoma Classification 1st-place team covered in this repository
   (solution-siim-isic-1st-place, authors Bo Liu, Qishen Ha, Gary) — the same
   team reached the top 4 in two different competitions years apart. This
   rests on the repository's published SIIM-ISIC record, not on a source
   fetched for this guide.

Where the two competitions agree (bbox-crop metric-learning retrieval,
community annotations as first-class inputs, open-set decisions as tuned
components), the humpback map remains the deeper comparison for the
classification-vs-retrieval paradigm question; this guide's contribution is the
multi-species setting, pseudo-label depth, and the species-conditional
open-set handling.

## Compute and reproducibility

Per-solution resource documentation [claim:approach-1st-01][claim:approach-4th-01]:

- **First place:** training documented as batch size 16-32 on 2-8x NVIDIA
  Tesla V100 (32GB), compute provided by Preferred Networks per the
  write-up's acknowledgement; no wall-clock or total GPU-hour totals.
- **Second place:** hardware implied by the performance tips (efficientnet_l2
  training on RTX3090 with gradient checkpointing + mixed precision at batch
  16; without checkpointing even batch 2 OOMs; Z by HP sponsored hardware per
  the Acknowledge section); NVIDIA PyTorch build ~20% faster than the official
  1.11.0 image (throughput table in the write-up); no GPU count or hours.
- **Third place:** Kaggle TPU resources mentioned for the part models; no
  hardware detail elsewhere.
- **Fourth place:** no hardware documentation at all.

Code availability: only the first place published repositories
(solution-happywhale-1st): knshnb/kaggle-happywhale-1st-place (HEAD 3dd9f46;
HEAD environment upgraded post-competition to PyTorch 2/Python 3.14 and
explicitly NOT re-verified against reported scores; competition-era code at the
`kaggle-submission` tag: Python 3.10, PyTorch 1.11, Lightning 1.5, original
Dockerfile) and tyamaguchi17/kaggle-happywhale-1st-place-solution-charmq (HEAD
c4ca5e2). Neither ships a license file, so reuse rights are not established.
The second, third, and fourth places are references-only (third place links
public training notebooks; fourth place links datasets and discussion threads).
No reproduction was executed for this guide.

Historical dependency and reproducibility caveats: the whole stack is 2022-era
(PyTorch 1.11/Lightning 1.5 for the competition code, tf_efficientnet/DOLG/
ConvNext via pytorch-image-models era toolchains); the winning pipelines depend
on community datasets released mid-competition (jpbremer fullbody/backfin,
phalanx, awsaf49) whose pages render mostly unstated licenses
[claim:external-data-01]; and the fourth place's detection quality depended on
9 rounds of manual OOF inspection — human-in-the-loop effort that is not
captured by any code artifact [claim:approach-4th-01].

## Bounded lesson

In this open-set multi-species photo-ID task, all reviewed top teams converged
on ArcFace-style metric-learning retrieval over community bbox crops, and the
separation came less from backbone choice than from late-stage pseudo-labeling
rounds and open-set new_individual decision tuning: second place called
pseudo-labeling "the key", first place's two late-competition rounds (day-before-deadline and final day) moved private
0.85959 -> 0.87579, and fourth place's species-relative thresholds added
~0.005 public LB [claim:lesson-01]. With verified top scores tight
(0.87579 / 0.87262 / 0.86517) and each score embedding a different decision
rule and ensemble scale, adjacent-rank gaps cannot be read as model-quality
differences — the first place's own 2-model confirmation (0.87336 private,
"could still win first place") demonstrates it [claim:comparability-01]. This
lesson is bounded to these four solutions and this competition; it is not a
general claim about all retrieval or photo-ID tasks.

## Suggested first experiment

Editorial inference, offered as a starting point rather than a reproduction
claim [claim:lesson-01]: with authorized access to the official data
[claim:data-01], build an identity-grouped split; train ONE small EfficientNet
embedding model with an ArcFace head on community-style full-body crops (the
jpbremer-style inputs the second and third places used
[claim:external-data-01]); measure MAP@5 on a held-out identity split. Then run
exactly one pseudo-labeling round at a 0.8 confidence threshold (the second
place's setting [claim:pseudolabel-01]) and one new_individual threshold sweep
bracketing the 0.11-0.16 new-id range the third place estimated
[claim:newindividual-01]. Stop when the single pseudo round's local MAP@5 gain
flattens. This experiment isolates the two levers this guide flags and is
explicitly NOT a claim of reaching the 0.87-level scores, which depend on the
multi-round pseudo stack, community annotation quality, and large ensembles
[claim:comparability-01].

## Transferable lessons and limits

Transferable lessons, bounded to the reviewed evidence:

1. Late-stage pseudo-labeling rounds were the most consistently credited lever
   across four independent top teams; budget deadline-aware rounds and track
   per-round LB progression [claim:pseudolabel-01].
2. The open-set rejection class is a tuned model component; per-species
   conditional thresholds (fourth place) are a structured extension of the
   humpback-era threshold tuning [claim:newindividual-01].
3. Community annotation datasets were first-class inputs at every reviewed top
   team; document provenance and licenses before depending on them
   [claim:external-data-01].
4. Humpback-era tricks do not transfer automatically: flip id-doubling,
   humpback-data pretraining, and mask-channel inputs all failed here for the
   teams that tested them [claim:flip-contrast-01].
5. Ensemble scale and decision rules, not backbone choice, explain tight score
   gaps; check a small ensemble before scaling (first place's 2-model
   confirmation) [claim:comparability-01].

Limits: four of the top teams were reviewed (ranks 1-4); ranks 5+ were not.
Trick deltas are author-reported stage progressions, not ablations. No
reproduction was executed. The third place's final score was unverifiable at
authoring time (the author-observed 2026-12-07 render showed it: 0.86974, not
independently reproduced) and its three threads are one team's account
[claim:final-01]. Two teams disagree
on sub-center ArcFace and ConvNeXt; both results stand [claim:approach-1st-01]
[claim:approach-4th-01].

## Sources, gaps, and corrections

Sources (all accessed 2026-12-06): official overview, data page, rules, final
leaderboard, and the host's finalized recap thread (source-happywhale-official-
overview / -data / -rules / -leaderboard / -recap); first-place write-up and
its two pinned code repositories (source-happywhale-1st-writeup,
-1st-code-knshnb, -1st-code-charmq); second-place write-up
(source-happywhale-2nd-writeup); the three lafe third-place threads
(source-happywhale-3rd-writeup-part / -total / -supplement); fourth-place
write-up (source-happywhale-4th-writeup); and the two community dataset sources
(source-happywhale-community-fullbody-jpbremer,
-community-bbox-awsaf49). Kaggle pages were rendered through the r.jina.ai
proxy (the rules page needed a second fetch after ~12s pacing); GitHub through
the API and raw file fetches.

### Source coverage note

Four independently authored primary solution sources were reviewed, covering
ranks 1-4: first place (two authors: knshnb and charmq, two pinned repos, no
license), second place (Rist Whales; takuoko named in the body; no repository),
third place (lafe; three threads, citation block lafe/tik_boa/cuteffff/老肥/Jupiter;
"3rd in this Competition" badges confirm rank), and fourth place (All Data Are
Ext; posted by Bo/boliu0 per the discussion index, teammate @haqishen named in
the body; rendered page has no byline or date). No author overlap between the
four teams. Two structured solution records ship with this guide
(solution-happywhale-1st, solution-happywhale-4th); second and third place are
evidence-map coverage via write-ups only. The official metric tag renders as
generic "MAP@{K}" while the Evaluation prose names MAP@5; the prose is treated
as the metric definition [claim:metric-01].

Editorial cross-reference (no claim marker; repo-internal): the fourth-place
team "All Data Are Ext" is the SIIM-ISIC Melanoma Classification 1st-place team
in this repository's published coverage (solution-siim-isic-1st-place: Bo Liu
(boliu0), Qishen Ha (haqishen), Gary), making this the same team's second
top-4 appearance across competitions. Recorded as an observation, not as an
externally verified claim.

### Gaps

Recorded at inspection; unresolved during authoring [claim:gaps-01]:

- The rank-3 leaderboard row was absent from both 2026-12-06 renderings (list jumps 2 -> 4); the briefing's 0.86974 for lafe was unverifiable and deferred at authoring time. The author-observed 2026-12-07 re-fetch rendered the rank-3 row (lafe 0.86974, 266 entries), but independent same-day re-checks could not reproduce it (absent in 3 reviewer fetches) — the gap is not independently closed and the row remains intermittent. Rank 3 itself was confirmed by write-up badges and the host recap list.
- The host recap's curated write-up list omits the 2nd-place write-up that the
  leaderboard row links.
- The 4th-place write-up renders without a byline or date; authorship rests on
  the discussion index and the body's teammate mention.
- The briefing's 2nd-place membership "ishikei" could not be verified at authoring time; the author-observed 2026-12-07 render showed the write-up's citation block naming "takuoko, ishikei, tascj" (and the badge date "Apr 21, 2022"), which would confirm that item, but independent same-day re-verification was not established. tascj0's public profile shows 2/1588 with teammates takuok and amanatsu.
- The phalanx bbox dataset thread was not independently fetched; attribution
  taken from the first-place write-up.
- Community dataset licenses are largely unstated (awsaf49 renders "Unknown";
  jpbremer's dataset license not inspected beyond the threads).
- Second, third, and fourth places document no hardware or GPU-hour totals.
- The briefing's "private ~76%" figure matched no verified rendering; the
  verified final private scores are 0.87579 / 0.87262 / 0.86517, with rank 3
  (0.86974) author-observed on the 2026-12-07 re-fetch but not independently
  verified.

### Unresolved questions

- What was lafe's final private score, and did the 2026-12-06 missing rank-3
  row reflect the post-competition leaderboard cleaning the host recap
  describes? The author-observed 2026-12-07 re-fetch rendered lafe at 0.86974,
  but independent same-day re-checks could not reproduce it; the question
  remains open pending an independent render, and the cause of the earlier
  absence remains undocumented.
- Why did sub-center ArcFace work for the first place but fail for the fourth
  place, on the same competition? (Both results stand; no source reconciles
  them.)
- What is the leakage boundary between pseudo-labeled test images and the
  scored test set for the teams that pseudo-labeled aggressively? (No reviewed
  source documents it; the third place is the only team describing a
  validation-decontamination step.)
- How sensitive are the top scores to the new_individual thresholds around the
  reported values (no sensitivity sweeps in the reviewed sources)?
- Would a matched-decision-procedure comparison of the 4-model (second) and
  12-model (fourth) ensembles isolate ensemble scale from model quality? (Not
  answered by the sources; this is the comparability caveat operationalized.)