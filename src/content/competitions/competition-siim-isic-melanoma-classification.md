---
# Competition guide — see templates/competition.md and docs/content-model.md.
# Published after exact-head independent review per docs/editorial-workflow.md;
# reviewer identity and date recorded in the frontmatter below.
schema_version: 1
id: competition-siim-isic-melanoma-classification
slug: siim-isic-melanoma-classification
status: published
title: "SIIM-ISIC Melanoma Classification: imbalance, external data, and rank averaging"
summary: >-
  A full guide to the four documented top solutions for identifying
  melanoma in lesion images: a rare-positive imbalanced image task where the
  winning moves were pooling prior-year ISIC data, stabilizing validation
  across years, enriching the binary target, pseudo-labeling the test set,
  and combining heterogeneous models by rank-averaging.
short_summary: "Melanoma lesion classification: pooling prior ISIC years, cross-year validation, pseudo-labeling, and rank-averaged ensembles."
learning_card:
  outcome: "Explain how four top teams handled a rare-positive image task: pooled multi-year validation, target enrichment, pseudo-labeling, and rank-averaged ensembling — and why their CV numbers are not comparable across teams."
  prerequisites:
    - "Understand binary classification with a rare positive class, convolutional image models, and k-fold cross-validation."
  actual_data_access:
    instructions: "For actual-data work, obtain authorized train.csv and image data from the official data page. Sign-in and rule acceptance are required, and the data is CC BY-NC 4.0 for non-commercial use. Competition data is not bundled. No executed project is published here."
    url: https://www.kaggle.com/competitions/siim-isic-melanoma-classification/data
reviewed_by: review-practice-siim subagent qwen4-35b-a3b (policy-named Claude Sonnet unavailable)
reviewed_at: '2026-12-06'
meta_kaggle_id: "20270"
kaggle_bible_completeness_level: 3
kaggle_bible_completeness_label: full-guide
editorial_status: published
kaggle_slug: siim-isic-melanoma-classification
competition_url: "https://www.kaggle.com/competitions/siim-isic-melanoma-classification"
end_date: "2020-08-17"
coverage: reviewed
modalities:
  - image
tasks:
  - binary-classification
dataset_characteristics:
  - imbalanced
  - grouped-entities
  - external-data
metrics:
  - id: mcauc
    name: "Mean Columnwise Area Under Receiver Operating Characteristic Curve (MCAUC)"
    direction: maximize
    aggregation: >-
      The meta-Kaggle inventory records MCAUC, maximized; the official
      overview's Evaluation prose describes a single area under the ROC curve
      between predicted probability and observed target while the same page's
      metric tag names MCAUC; winners were determined by private-leaderboard
      ranking of selected submissions.
    source_id: source-siim-isic-meta-inventory
learning_goals:
  - "Stabilize validation for a rare-positive image task by pooling auxiliary same-domain years and tracking a combined-data metric alongside a same-year sanity check."
  - "Replace or enrich a binary target with a richer mapped label set when the data supports it, and measure the gain on stable folds."
  - "Combine heterogeneous models by rank-averaging their probability predictions instead of averaging raw scores."
  - "Use pseudo-labeling on the test set with explicit upsampling rules, and recognize which validation boundaries it blurs."
  - "Treat a noisy public leaderboard as weak feedback: select by local CV and prefer ensembles whose stability you measured."
solution_ids:
  - solution-siim-isic-1st-place
  - solution-siim-isic-2nd-place
  - solution-siim-isic-3rd-place
  - solution-siim-isic-4th-place
practice_ids:
  - practice-rare-positive-rebalancing
source_ids:
  - source-siim-isic-official-overview
  - source-siim-isic-official-data
  - source-siim-isic-official-rules
  - source-siim-isic-official-leaderboard
  - source-siim-isic-siim-host-summary
  - source-siim-isic-meta-inventory
  - source-siim-isic-1st-writeup
  - source-siim-isic-1st-paper
  - source-siim-isic-1st-code
  - source-siim-isic-2nd-writeup
  - source-siim-isic-2nd-code
  - source-siim-isic-3rd-writeup
  - source-siim-isic-3rd-code
  - source-siim-isic-4th-writeup
claims:
  - id: task-01
    statement: >-
      SIIM-ISIC Melanoma Classification (Kaggle id 20270, May–August 2020)
      asks participants to identify melanoma in images of skin lesions,
      predicting per-image malignancy (binary target) using images within the
      same patient; the hosts are the Society for Imaging Informatics in
      Medicine (SIIM) and the International Skin Imaging Collaboration (ISIC),
      and the event is a Featured Prediction Competition.
    kind: source-reported
    evidence:
      - source_id: source-siim-isic-official-overview
        locator: "Overview Description section"
        support_summary: >-
          The overview frames the task as identifying melanoma in lesion
          images, notes patient-level contextual information may help, and
          attributes the competition to SIIM and ISIC.
      - source_id: source-siim-isic-official-data
        locator: "'What am I predicting?' section"
        support_summary: >-
          The data page states the target is binary (0 benign / 1 malignant)
          and describes the lesion-image inputs.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official competition framing, 2020 edition."
    limitations: "Does not certify current data availability or any historical score."
  - id: data-01
    statement: >-
      The data comprises train.csv, test.csv, and sample_submission.csv plus
      image directories: DICOM files (readable with pydicom, carrying image
      and metadata), JPEG copies, and TFRecords resized to a uniform
      1024x1024; CSV columns are image_name, patient_id, sex, age_approx,
      anatom_site_general_challenge, diagnosis (train only), benign_malignant,
      and target, with the target binarized 0 = benign and 1 = malignant.
    kind: source-reported
    evidence:
      - source_id: source-siim-isic-official-data
        locator: "Data-format, Files, and Columns sections"
        support_summary: >-
          The data page describes the DICOM/jpeg/tfrecords layout (TFRecords
          uniform 1024x1024), lists the three CSV files and the column set,
          and defines the binary target.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official data description at access time."
    limitations: "Row counts and per-image counts are not shown on the rendered page."
  - id: data-02
    statement: >-
      The dataset must be cited as "The ISIC 2020 Challenge Dataset
      https://doi.org/10.34970/2020-ds01 (c) by ISDIS, 2020" under CC BY-NC
      4.0; images were generated by ISIC from Hospital Clínic de Barcelona,
      Medical University of Vienna, Memorial Sloan Kettering Cancer Center,
      Melanoma Institute Australia, The University of Queensland, and the
      University of Athens Medical School; the rules restrict data access and
      use to non-commercial academic research and competition use.
    kind: source-reported
    evidence:
      - source_id: source-siim-isic-official-data
        locator: "Citation block"
        support_summary: >-
          The data page's citation block gives the ISIC 2020 Challenge Dataset
          citation, DOI, ISDIS attribution, CC BY-NC 4.0 license, and the
          six contributing institutions.
      - source_id: source-siim-isic-official-rules
        locator: "DATA ACCESS AND USE provision"
        support_summary: >-
          The rules state data access and use is CC BY-NC 4.0 with
          attribution, limited to non-commercial, academic research and
          competition use.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Historical competition data-use terms."
    limitations: "Does not establish any current redistribution right."
  - id: data-03
    statement: >-
      External data is permitted only if posted to the Official External Data
      Thread with provenance; only publicly and freely available external data
      qualifies submissions for prizes, and hand-labeling of the test set is
      prohibited; all four registered top teams trained with prior-year ISIC
      data (2017–2019) via community-repackaged TFRecord and JPEG datasets.
    kind: source-reported
    evidence:
      - source_id: source-siim-isic-official-rules
        locator: "EXTERNAL DATA provision"
        support_summary: >-
          The rules permit external data posted to the Official External Data
          Thread with provenance, restrict prize eligibility to publicly and
          freely available data, and prohibit hand-labeling the test set.
      - source_id: source-siim-isic-1st-writeup
        locator: "'How we survived the shake' section"
        support_summary: >-
          The 1st-place team states it used 2018+2019+2020 data for both
          training and validation.
      - source_id: source-siim-isic-2nd-writeup
        locator: "'From 2 Class to 3 Class' and 'Pseudolabeling' sections"
        support_summary: >-
          The 2nd-place author trained on 2019+2020 data and used 2019
          diagnoses to relabel 2020 unknowns.
      - source_id: source-siim-isic-3rd-writeup
        locator: "Main submission paragraph"
        support_summary: >-
          The 3rd-place team states it used 2017-2018-2019 + 2020 TFrecords
          from Chris Deotte.
      - source_id: source-siim-isic-4th-writeup
        locator: "Topic-author reply"
        support_summary: >-
          The 4th-place author's reply lists 2017-2018-2019+2020 TFRecords
          from Chris Deotte as the training data.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Historical competition policy and the registered teams' reported practice."
    limitations: "The inspected sources do not verify each team's thread postings or dataset provenance beyond the write-up descriptions."
  - id: metric-01
    statement: >-
      The meta-Kaggle inventory records the evaluation metric as MCAUC ("Mean
      Columnwise Area Under Receiver Operating Characteristic Curve"),
      direction maximize; the official overview's Evaluation prose says
      submissions are evaluated on "area under the ROC curve between the
      predicted probability and the observed target", while the same page's
      metric tag names MCAUC; the relationship between the two wordings is not
      explained in the sources and is unresolved.
    kind: source-reported
    evidence:
      - source_id: source-siim-isic-meta-inventory
        locator: "Inventory row id=20270: metric_abbreviation, metric_name, metric_direction"
        support_summary: >-
          The inventory records MCAUC, "Mean Columnwise Area Under Receiver
          Operating Characteristic Curve", direction maximize.
      - source_id: source-siim-isic-official-overview
        locator: "Evaluation section and metric tag"
        support_summary: >-
          The Evaluation prose describes a single area under the ROC curve;
          the rendered page's metric tag reads "Mean Columnwise Area Under
          Receiver Operating Characteristic Curve".
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Historical competition configuration."
    limitations: "The sources do not define MCAUC's columnwise aggregation; all four registered teams report plain AUC-style scores without naming the aggregation."
  - id: lifecycle-01
    statement: >-
      The competition ran from 2020-05-27 to a final submission deadline of
      2020-08-17 23:59 UTC, with the entry and merger deadline 2020-08-10;
      total prizes were USD 30,000 — leaderboard prizes of $10,000, $6,000,
      and $4,000 plus $5,000 each for the With Context and Without Context
      special prizes; maximum team size was 5; participants could make 5
      submissions per day and select up to 3 final submissions.
    kind: source-reported
    evidence:
      - source_id: source-siim-isic-official-rules
        locator: "Competition Timeline, competition-specific terms, Team Limits, Submission Limits"
        support_summary: >-
          The rules page lists the timeline dates, the $30,000 total split
          $10,000/$6,000/$4,000 plus two $5,000 special prizes, team size 5,
          5 submissions per day, and up to 3 selected final submissions.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Historical competition configuration."
    limitations: "The inventory's '3 prizes' field counts the leaderboard prizes; the special prizes are documented on the rules page and SIIM host page."
  - id: participation-01
    statement: >-
      The inventory row and the overview page's widgets record 3,308 teams,
      4,110 competitors, and 101,845 submissions; the SIIM host page reports
      slightly higher figures (3,314 teams, 4,120 competitors, 102,544
      submissions); the difference is not explained in the sources.
    kind: source-reported
    evidence:
      - source_id: source-siim-isic-meta-inventory
        locator: "Inventory row id=20270: team_count, competitor_count, submission_count"
        support_summary: "The inventory records 3,308 teams, 4,110 competitors, 101,845 submissions."
      - source_id: source-siim-isic-official-overview
        locator: "Participation widgets"
        support_summary: >-
          The rendered overview page shows 4,110 participants, 3,308 teams,
          and 101,845 submissions.
      - source_id: source-siim-isic-siim-host-summary
        locator: "Challenge description paragraph"
        support_summary: >-
          The SIIM page reports 3,314 teams and 4,120 competitors with 102,544
          submissions.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Snapshot figures at each source's access time."
    limitations: "The sources do not reconcile the differing counts; they may reflect different snapshot dates."
  - id: special-prizes-01
    statement: >-
      Two special prizes of $5,000 each were offered — "With Context" (using
      patient-level context) and "Without Context" (not using it) — and the
      SIIM host page records that the With Context prize went to the 1st-place
      leaderboard finisher (All Data Are Ext) and the Without Context prize to
      the 2nd-place finisher (aloe).
    kind: source-reported
    evidence:
      - source_id: source-siim-isic-official-rules
        locator: "Competition-specific terms, prizes"
        support_summary: >-
          The rules list $5,000 prizes for the With Context and Without
          Context special categories.
      - source_id: source-siim-isic-siim-host-summary
        locator: "Special prize outcome paragraph"
        support_summary: >-
          The SIIM page states the With Context special prize went to the 1st
          place leaderboard finisher and the Without Context prize to the 2nd
          place leaderboard finisher.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Historical competition structure and host-recorded outcome."
    limitations: "The rules page does not enumerate stacking or per-category limits beyond the two named prizes."
  - id: leaderboard-01
    statement: >-
      The rendered final private leaderboard shows rank 1 "All Data Are Ext"
      at 0.9490, rank 3 "Deloitte Analytics Spain" at 0.9484, and rank 4
      "Atagi Yuya" at 0.9476; the rank-2 row ("aloe" per the SIIM host page)
      did not render in either 2026-12-04 fetch, so the second-place final
      private score was not verifiable from those inspected sources; an
      author-observed 2026-12-07 re-fetch rendered the rank-2 row ("aloe"
      0.9485, 61 entries), but independent same-day re-checks (r.jina.ai,
      ~12s pacing, retries) could not reproduce it — aloe absent in 5
      reviewer fetches — so the row remains intermittent, the value is
      author-observed, and the second-place final private score is not
      independently verified.
    kind: source-reported
    evidence:
      - source_id: source-siim-isic-official-leaderboard
        locator: "Final private leaderboard render, ranks 1 and 3–49 (2026-12-04); author-observed rank-2 render (2026-12-07, not independently reproduced)"
        support_summary: >-
          The 2026-12-04 render shows All Data Are Ext 0.9490 (rank 1),
          Deloitte Analytics Spain 0.9484 (rank 3), Atagi Yuya 0.9476 (rank
          4); no rank-2 row rendered in either fetch. The author-observed
          2026-12-07 re-fetch rendered rank 2 aloe 0.9485 (61 entries), but
          independent same-day re-checks could not reproduce it (aloe absent
          in 5 reviewer fetches).
      - source_id: source-siim-isic-siim-host-summary
        locator: "Top 3 Winning Teams block"
        support_summary: >-
          The SIIM page names aloe as the 2nd-place leaderboard finisher.
      - source_id: source-siim-isic-2nd-writeup
        locator: "Ensemble list paragraph"
        support_summary: >-
          The 2nd-place write-up lists per-model CV and public scores but does
          not state the selected ensemble's private score.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Leaderboard rounding is to four decimals as displayed."
    limitations: "A leaderboard row does not attribute a score to pipeline components."
  - id: shake-01
    statement: >-
      The 1st-place team described the public leaderboard as having huge
      variance because the test set is very small with a very small proportion
      of positives, reported single-model LB–CV correlation as essentially
      zero with larger ensembles more stable, and in the topic thread Qishen
      Ha described the outcome as "a shake down -- from CV 0.9638 to pvt LB
      0.9490", noting many teams with CV around 0.93 reached private 0.94xx;
      a commenter (nroman) observed the team "gained 886 places" between the
      public and private leaderboards.
    kind: source-reported
    evidence:
      - source_id: source-siim-isic-1st-writeup
        locator: "'How we survived the shake' section and topic-thread comments"
        support_summary: >-
          The write-up states the test set is very small with very few
          positives so public LB has huge variance, and that single-model
          LB–CV correlation is essentially zero while bigger ensembles are
          more stable; topic author Qishen Ha's comment describes "a shake
          down -- from CV 0.9638 to pvt LB 0.9490"; commenter nroman writes
          "You gained 886 places".
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Context specific to this competition's small positive-sparse test slice."
    limitations: "The inspected sources do not quantify the public-LB standard deviation; the 886-place figure is a commenter's observation, not a host figure."
  - id: successor-01
    statement: >-
      A competition-host comment in the 4th-place write-up thread (Jochen
      Weber) refers to this event as "the last (2020 SIIM-ISIC) Melanoma
      challenge" and links the successor isic-2024-challenge on Kaggle; the
      reviewed sources do not document a re-release or extension of this
      competition itself.
    kind: source-reported
    evidence:
      - source_id: source-siim-isic-4th-writeup
        locator: "Competition-host comment (Jochen Weber)"
        support_summary: >-
          The host comment references "the last (2020 SIIM-ISIC) Melanoma
          challenge" and links the isic-2024-challenge competition on Kaggle.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Host comment observed in the write-up thread at access time."
    limitations: "The reviewed sources do not establish whether the 2020 dataset was re-released as a separate competition; no such competition appears in the repository inventory under this id."
  - id: lesson-01
    statement: >-
      For a rare-positive image-classification task, the four documented top
      solutions converged on stabilizing validation by pooling auxiliary
      same-domain years, replacing or enriching the binary target, and
      combining heterogeneous models by rank-averaging or weighted blending;
      none of the reviewed sources establishes that any specific backbone
      wins, and the ensemble and target gains are not ablated in isolation.
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - "solution-siim-isic-1st-place#validation-01"
      - "solution-siim-isic-1st-place#ensemble-01"
      - "solution-siim-isic-2nd-place#pseudolabel-01"
      - "solution-siim-isic-4th-place#selection-01"
    reproduction_ids: []
    conditions: >-
      Applies when auxiliary same-domain data with a higher positive rate is
      available, a richer label set exists, and multiple heterogeneous models
      can be trained and combined.
    limitations: >-
      The inference is bounded by four self-reported solutions; it does not
      establish causal contributions of individual moves, and the 2nd-place
      final private score is unavailable in the inspected sources.
---

## At a glance

SIIM-ISIC Melanoma Classification (Kaggle id 20270, May–August 2020) asks for the probability that a skin-lesion image is malignant (`target`), from images of the same patient supplied as DICOM, JPEG, and TFRecord copies [claim:task-01]. The instructive part is not the model menu — every registered top team used EfficientNets — but how the teams handled a rare positive: the 2020 training set had 1.76% melanomas, the public test slice was too small to trust, and the winning moves were pooling prior-year ISIC data, stabilizing validation across years, enriching the binary target, and combining models by rank-averaging [claim:lesson-01]. The competition also produced a documented shake-up: the 1st-place team described single-model LB–CV correlation as essentially zero and "gained 886 places" between leaderboards [claim:shake-01]. External data was decisive and policy-governed: prior-year ISIC data was permitted when posted with provenance, and all four registered teams used it [claim:data-03]. This is an advanced vision case: imbalance, grouped patients, external data, and a noisy public leaderboard.

**Coverage:** reviewed. Four solution records are registered — 1st ("All Data Are Ext"), 2nd ("aloe"), 3rd ("Deloitte Analytics Spain"), and 4th ("Atagi Yuya") — each backed by its own write-up, plus three code repositories (1st, 2nd, 3rd), the 1st-place team's arXiv paper, four official competition pages, the SIIM host summary, and the meta-Kaggle inventory row. Official pages and write-ups were inspected through a rendering proxy on 2026-12-04. Other leaderboard teams (ranks 5–49, visible in the render) and the many public notebooks referenced by the solutions are not registered; only the four documented top teams have structured records.

## Suggested first experiment

Editorial inference: on a small authorized sample, train one EfficientNet-family model twice under identical folds — once with the binary target (BCE), once with a 9-class diagnosis target (cross-entropy, MEL-class softmax) — comparing fold-stable CV, and stop when the diagnosis-target CV stops improving. This mirrors the 1st-place team's reported ~+0.01 target gain [View evidence](#evidence-solution-siim-isic-1st-place-target-01); it is a design sketch supported by [claim:lesson-01], not a reproduction, and it presumes the `diagnosis` column is available and does not fit the winning compute budget unless measured.

## Problem, data, and evaluation

Each row is one lesion image; the target is binary `target` (0 benign / 1 malignant), and the official framing encourages using images within the same patient, so `patient_id` groups rows that share a patient [claim:data-01]. The data arrives as DICOM files (readable with pydicom and carrying image plus metadata), JPEG copies, and TFRecords resized to a uniform 1024x1024, alongside `train.csv`, `test.csv`, and `sample_submission.csv`; columns include `sex`, `age_approx`, and `anatom_site_general_challenge`, and `diagnosis` appears in train only [claim:data-01]. The dataset must be cited as "The ISIC 2020 Challenge Dataset" (DOI 10.34970/2020-ds01, ISDIS 2020) under CC BY-NC 4.0, and the rules restrict data use to non-commercial academic research and competition use [claim:data-02].

External data was permitted only through the Official External Data Thread with provenance, and only publicly and freely available data qualified for prizes; all four registered teams trained with prior-year ISIC data (2017–2019) via community-repackaged datasets [claim:data-03]. This is the competition's central data characteristic: the prior-year data carried a materially higher positive rate (17.85% vs 1.76% in 2020, per the 1st-place paper), which the winning team credits for AUC stability.

The metric is recorded as MCAUC ("Mean Columnwise Area Under Receiver Operating Characteristic Curve"), maximized, in the meta-Kaggle inventory; the overview's Evaluation prose describes a single area under the ROC curve, and the same page's metric tag names MCAUC — the relationship between the two wordings is not explained in the sources and is recorded as unresolved [claim:metric-01]. The competition ran from 2020-05-27 to a 2020-08-17 23:59 UTC deadline, with USD 30,000 in prizes (three leaderboard places plus two $5,000 special prizes), teams of at most five, 5 submissions per day, and up to 3 selected final submissions [claim:lifecycle-01]. Participation was large: 3,308 teams / 4,110 competitors / 101,845 submissions per the inventory and overview widgets, though the SIIM host page reports slightly higher counts [claim:participation-01]. The With Context and Without Context special prizes went to the 1st- and 2nd-place finishers respectively, per the host [claim:special-prizes-01].

## Approaches

**All Data Are Ext (1st).** Bo Liu, Qishen Ha, and Gary validated on combined 2018+2019+2020 data, tracking cv_all (pooled, stable) and cv_2020 (sanity check), and never used public-LB feedback in development [View evidence](#evidence-solution-siim-isic-1st-place-validation-01). They replaced the binary target with a 9-class diagnosis target under cross-entropy (mapping 2020 labels onto the 2019 set) and scored predictions as the MEL-class softmax probability, reporting ~+0.01 over binary BCE [View evidence](#evidence-solution-siim-isic-1st-place-target-01). The final system is an 18-model ensemble — EfficientNet B3–B7 plus se_resnext101 and resnest101, some with 14 metadata features, inputs 384–896 read from Chris Deotte's resized jpegs — combined by ranking each model/fold's probabilities to uniform [0,1] and averaging them (rank averaging) [View evidence](#evidence-solution-siim-isic-1st-place-ensemble-01). The selected Ensemble 1 (optimized on cv_all) scored cv_all=0.9845, cv_2020=0.9600, public=0.9442, private=0.9490 and won; Ensemble 2 (optimized on cv_2020) scored private 0.9481 but was not submitted [View evidence](#evidence-solution-siim-isic-1st-place-final-01). Training ran on up to 8 NVIDIA Tesla V100 GPUs in mixed precision [View evidence](#evidence-solution-siim-isic-1st-place-resources-training-01).

**aloe (2nd).** Ian Pan worked solo, training EfficientNet-B6 (noisy-student weights, 512x512) and B7 (640x640) on 2019+2020 data with 5-fold CV on 2020 data only, using Chris Deotte's triple stratified splits and taking the best of 3 snapshots per fold [View evidence](#evidence-solution-siim-isic-2nd-place-validation-01). He relabeled the task from 2 classes to 3 (other, benign nevus, melanoma) by training a 2019-only diagnosis model and using it to label 2020 unknowns (5th-percentile nevus threshold), then trained vanilla cross-entropy, upsampling 2020 melanomas 7x [View evidence](#evidence-solution-siim-isic-2nd-place-target-01). Pseudo-labeling was described as key: the 5-fold B6 model produced soft 3-class test labels, pseudo-melanomas (>0.5) were upsampled 7x, and training used cpmpml's soft cross-entropy [View evidence](#evidence-solution-siim-isic-2nd-place-pseudolabel-01). The selected solution was an ensemble of three 5-fold models (B6, B7, pseudo-labeled); the author notes the highest private-LB solution was the pseudo-labeled model alone, which was not selected, and that metadata models reached best private 0.945 but were dropped for Without Context eligibility [View evidence](#evidence-solution-siim-isic-2nd-place-ensemble-01). Augmentation was RandAugment (N=3, M/30, M~Poisson(12)) plus 10 square-crop TTA; mixup, cutmix, and grid mask did not help [View evidence](#evidence-solution-siim-isic-2nd-place-pseudolabel-01).

**Deloitte Analytics Spain (3rd).** Masdevallia worked solo. The main pipeline was an ensemble of 8 EfficientNet-B6 models at image sizes 256/384/512/768, built from vbhargav875's EfficientNet-B5_B6_B7 notebook, trained on 2017–2020 TFRecords with hair augmentation, heavy TTA, and metadata; finals were trained on all available data without validation, scoring 0.9481 private / 0.9596 public [View evidence](#evidence-solution-siim-isic-3rd-place-approach-01). For the submitted solution the author added two public notebooks (rajnishe's rc-fork 384x384 and ajaykumar7778's efficientnet-cv) for diversity; per the author's reply the final solution was a simple average of 10 models (8 own + 2 public notebooks) with metadata added by weighted average, scoring 0.9484 private / 0.9620 public — matching the leaderboard's rank-3 row [View evidence](#evidence-solution-siim-isic-3rd-place-submission-01). Training ran on Kaggle TPU kernels (TPU v3-8, 8 cores) [View evidence](#evidence-solution-siim-isic-3rd-place-resources-training-01).

**Atagi Yuya (4th).** tacorice's post is mostly selection rationale: three models were submitted — (1) the best-scoring model, (2) a blend of the best with a CV-considered model, (3) a blend of a non-best model with a CV-considered model — and model (3) placed 4th while (1) was the worst; the author concludes the highest public-scoring models tend to be low-sensitivity and overfit the public leaderboard, and advises "Trust CV" [View evidence](#evidence-solution-siim-isic-4th-place-selection-01). The pipeline, from the author's reply, was EfficientNet-B6 at 384x384 on 2017–2020 TFRecords with binary crossentropy, Adam, seed 42, and TTA 15, blended with paklau9's minmax-highest-public-lb-9619 notebook; the blend scored 0.9596 public / 0.9476 private [View evidence](#evidence-solution-siim-isic-4th-place-approach-01).

The four approaches agree on the broad shape — EfficientNet-class CNNs, multi-year ISIC data, 5-fold-style CV or CV-informed selection, TTA, and ensembling — and differ on the decisive moves: the 1st team pooled years for validation and rank-averaged 18 models; the 2nd team pseudo-labeled the test set and relabeled to 3 classes; the 3rd team enriched its own ensemble with public notebooks; the 4th team selected by CV and blended with a high-public notebook. No two teams document the same validation split, so only the final leaderboard scores are directly comparable.

## Validation strategy

The 1st-place team's scheme is the most explicitly documented: 5-fold CV on combined 2018+2019+2020 data using Chris Deotte's triple stratified leak-free folds, tracking cv_all (pooled) as the stable selection metric and cv_2020 (2020 only) as a sanity check, with public-LB feedback explicitly excluded from development [View evidence](#evidence-solution-siim-isic-1st-place-validation-01). The team reported single-model LB–CV correlation as essentially zero and attributed the high public scores of TPU/TF notebooks to public-LB luck [View evidence](#evidence-solution-siim-isic-1st-place-lb-variance-01).

The 2nd-place team validated on 2020 data only (5-fold, Deotte's triple stratified splits), treated single folds as unstable, and favored solutions with both reasonably high CV and LB because the public test slice held too few melanomas [View evidence](#evidence-solution-siim-isic-2nd-place-validation-01). The 3rd-place team used CV for experiments but trained finals on all data without validation, choosing epochs from earlier CV results; one commenter (28th place) reported the full-data approach "worked worse for us", so it is not universally validated [View evidence](#evidence-solution-siim-isic-3rd-place-epochs-01). The 4th-place team does not document its fold structure; it states CV was run at multiple resolutions with 384x384 best and that selection was CV-driven [View evidence](#evidence-solution-siim-isic-4th-place-approach-01).

These schemes are not directly comparable: cv_all mixes years with very different positive rates and is not comparable to a 2020-only CV number; the 2nd-place CV excludes test data while its pseudo-labeled model also saw test images; the 3rd-place finals had no validation at all. Only the final leaderboard scores are comparable across teams, and even those rest on different selected submissions.

The dedicated [rare-positive rebalancing practice](/practices/rare-positive-rebalancing/) turns this audit into a transferable method: test each class-balance move as one measured change against a frozen baseline on identical stable folds under the fixed official metric, judge by fold-stable local-CV movement when the evaluation slice is small or positive-sparse, and keep threshold work separate from the measured score.

## Top-solution comparison

| Rank | Team | Final private LB | Central moves |
| --- | --- | --- | --- |
| 1 | All Data Are Ext | 0.9490 | Multi-year pooled validation (cv_all/cv_2020); 9-class diagnosis target; 18-model rank-averaged ensemble [claim:leaderboard-01] |
| 2 | aloe | not verified (author-observed 0.9485 on 2026-12-07; intermittent render) | 3-class relabeling; pseudo-labeling with 7x upsampling; three-model no-metadata ensemble; Without Context special prize [claim:leaderboard-01] |
| 3 | Deloitte Analytics Spain | 0.9484 | 8-model multi-resolution EfficientNet-B6 ensemble on multi-year data; enriched with two public notebooks (10-model average + weighted metadata) [claim:leaderboard-01] |
| 4 | Atagi Yuya | 0.9476 | EfficientNet-B6 384x384; CV-driven selection; blend with a high-public notebook [claim:leaderboard-01] |

The 0.9490, 0.9484, and 0.9476 figures are the leaderboard-verified scores; the 2nd-place row's final private score did not render in the 2026-12-04 fetches and is not stated in the write-up; the author-observed 2026-12-07 render showed it (aloe 0.9485) but independent same-day re-checks could not reproduce it, so it is not independently verified [claim:leaderboard-01]. The stage scores quoted in the Approaches section are author-reported values produced under different pipelines and splits; they are not comparable across teams. The top-three spread (0.9490 to 0.9484, about 0.0006) is within the shake-up scale the 1st-place team describes [claim:shake-01], which is exactly why the team's pooled-validation and rank-averaging discipline — rather than any single score — is the transferable content here.

## Decisive techniques and evidence

- **Pooling prior-year data for validation (1st).** The team pooled 2018+2019+2020 data because the 2020 test set and training split are too small and too positive-sparse for stable AUC; cv_all tracked the pooled metric and cv_2020 a same-year sanity check. Conditions: auxiliary same-domain data with a higher positive rate (paper: 17.85% vs 1.76%). Limitation: cv_all is not comparable to a 2020-only CV number, and the stratification variables of Deotte's folds are not detailed in the inspected sources [View evidence](#evidence-solution-siim-isic-1st-place-validation-01).
- **Diagnosis-as-target with cross-entropy (1st).** Replacing the binary target with a 9-class mapped diagnosis target under cross-entropy reported ~+0.01; predictions used the MEL-class softmax probability. Conditions: a richer label set plus a documented year-to-year label mapping. Limitation: no ablation table rendered in the inspected fetches; Table 2 of the paper was not available at authoring time (the 2026-12-07 ar5iv re-fetch renders it natively) [View evidence](#evidence-solution-siim-isic-1st-place-target-01).
- **Rank averaging (1st).** Combining 18 heterogeneous models by ranking each model/fold's probabilities to uniform [0,1] and averaging. This is presented for combining models whose probability distributions differ; the inspected sources do not ablate it against plain probability averaging [View evidence](#evidence-solution-siim-isic-1st-place-ensemble-01).
- **Pseudo-labeling with upsampling (2nd).** Soft 3-class test pseudo-labels from a no-metadata 5-fold B6 model, pseudo-melanomas (>0.5) upsampled 7x, trained with soft cross-entropy. The author calls this key, but no ablation against the same architecture without pseudo-labeling is documented, and the pseudo-label model's CV includes test-data influence [View evidence](#evidence-solution-siim-isic-2nd-place-pseudolabel-01).
- **3-class relabeling (2nd).** Training a 2019-only diagnosis model and using it to label 2020 unknowns (5th-percentile nevus threshold), then training other/benign-nevus/melanoma with vanilla cross-entropy. Conditions: an auxiliary year carrying the richer labels [View evidence](#evidence-solution-siim-isic-2nd-place-target-01).
- **CV-driven selection over public-LB fit (4th, echoed by 2nd and 1st).** The 4th team's best-public model was its worst submission and it advises trusting CV; the 2nd team favored high-CV-plus-LB solutions; the 1st team excluded public-LB feedback entirely. This is a consistent practitioner consensus across the registered teams, not a controlled result [View evidence](#evidence-solution-siim-isic-4th-place-selection-01).
- **Notebook enrichment for diversity (3rd).** Adding two public notebooks to the team's own 8-model ensemble raised the private score from 0.9481 to 0.9484; the author describes trying "several things" and landing on a simple average plus weighted metadata. Conditions: the public notebook ecosystem being available at competition time [View evidence](#evidence-solution-siim-isic-3rd-place-submission-01).

## Unsuccessful approaches

Documented attempts that did not help, as reported by the teams themselves:

- Mixup, cutmix, and grid mask augmentations were tried by the 2nd-place author and "did not help"; RandAugment plus square-crop TTA was kept [View evidence](#evidence-solution-siim-isic-2nd-place-pseudolabel-01).
- Hair removal was tested by the 3rd-place author and "worked worse for me than hair augmentation", so hair augmentation was kept [View evidence](#evidence-solution-siim-isic-3rd-place-epochs-01).
- The 4th-place author's best-CV model was the worst of the three submitted models on the private leaderboard, interpreted as public-LB overfitting [View evidence](#evidence-solution-siim-isic-4th-place-selection-01).
- The 1st-place team tried optimizer and scheduler alternatives and saw "no much difference", keeping warmup plus cosine annealing with Adam throughout [View evidence](#evidence-solution-siim-isic-1st-place-validation-01).
- The 2nd-place team's metadata models scored better on private LB (best 0.945) but were dropped in the final days for Without Context eligibility — a trade-off, not a failure, recorded because it shaped the selected solution [View evidence](#evidence-solution-siim-isic-2nd-place-ensemble-01).

This list is not exhaustive: absence of a documented failure does not mean every experiment worked.

## Compute and reproduction

Compute configurations differ widely and are reported only partially. The 1st-place team trained on up to 8 NVIDIA Tesla V100 GPUs in mixed precision (batch 64, cosine annealing with one warm-up epoch, 15 epochs for most models, 18 for Model 1); total GPU-hours are not reported [View evidence](#evidence-solution-siim-isic-1st-place-resources-training-01). The 2nd-place team used 4 NVIDIA Quadro RTX 6000 24GB for the main models, earlier on 4 GTX 1080 Ti 11GB from a HOSTKEY grant (PyTorch 1.6, AMP, batch 64 or 32 with gradient accumulation 2); total GPU-hours are not reported [View evidence](#evidence-solution-siim-isic-2nd-place-resources-training-01). The 3rd-place team trained on Kaggle TPU kernels (TPU v3-8, 8 cores); TPU-hours are not reported [View evidence](#evidence-solution-siim-isic-3rd-place-resources-training-01). The 4th-place team does not state its hardware.

Code availability: the 1st, 2nd, and 3rd place teams published MIT-licensed repositories (inspected as text on 2026-12-04; not executed). The 4th-place write-up links no repository. The 1st-place team also published an arXiv paper (2010.05351) corroborating the write-up's validation, target, ensemble, and hardware claims. No solution was reproduced; no weights or gated data were downloaded. Data access is restricted: the competition data is CC BY-NC 4.0 for non-commercial academic research and competition use, and the prior-year ISIC datasets used by the teams are third-party repackagings whose current availability is not verified here.

## Transfer limits

The transfer limits [claim:lesson-01]: for a rare-positive image task, the documented top solutions converged on (a) pooling auxiliary same-domain years to stabilize validation, (b) replacing or enriching the binary target when a richer label set exists, and (c) combining heterogeneous models by rank-averaging or weighted blending rather than trusting a single model's public score. A participant could test (a) and (b) cheaply on a small authorized sample before committing to the 1st-place compute budget; a disconfirming experiment is to train the same architecture with and without the pooled-year validation and compare fold stability, or with and without the richer target and check whether the ~+0.01 gain replicates on a different split.

The lesson is bounded: it presumes auxiliary same-domain data and a richer label hierarchy; it does not establish that any specific backbone wins; the ensemble and target gains are not ablated in isolation; and the 2nd-place final private score is unavailable, so the top-two gap cannot be computed from the inspected sources. Competition-specific ingredients — Deotte's triple stratified folds, cpmpml's soft cross-entropy, the specific public notebooks — are implementation details, not transferable methods. A validation-practice cross-link (for example practice-validation-checks or practice-oof-ensembling) is future work: this record's `practice_ids` is empty until a practice's evidence matches this competition's imbalance and external-data setting.

## Sources, gaps, and corrections

Registered sources (all inspected 2026-12-04): official overview, data, rules, and leaderboard tabs and the meta-Kaggle inventory row (id 20270) — `accessible`, content reviewed; the SIIM host summary page — `accessible`; the 1st-, 2nd-, 3rd-, and 4th-place write-ups — `accessible`; the 1st-place arXiv paper (2010.05351) — `accessible`; and the 1st-, 2nd-, and 3rd-place MIT-licensed repositories — `accessible`. Kaggle pages are JS-rendered and were read through the r.jina.ai rendering proxy; rendered pages omit some interactive elements (author blocks, some leaderboard rows, comment counts). A 2026-12-07 render-gap re-fetch re-inspected the leaderboard, the 2nd-place write-up, the SIIM host summary and the arXiv paper: the arXiv paper's Table 2 renders natively (ar5iv) and the SIIM host page renders through the proxy again (direct fetch still returns a Cloudflare 403) — both independently reproduced on review; the previously absent rank-2 row and the write-up author block rendered in the author-observed fetch but could not be reproduced by independent same-day re-checks, so they remain intermittent and author-observed; each source record carries the dated details.

Gaps and unresolved questions:

- The rank-2 leaderboard row ("aloe") did not render in either 2026-12-04 fetch, and the 2nd-place write-up does not state the selected ensemble's private score; the author-observed 2026-12-07 render showed the row (aloe 0.9485, 61 entries), but independent same-day re-checks could not reproduce it — the gap is not independently closed and the row remains intermittent [claim:leaderboard-01].
- The metric naming (overview prose "area under the ROC curve" vs inventory/page metric tag MCAUC) is not reconciled in the sources [claim:metric-01].
- The 3rd-place post attaches 0.9484/0.9620 to the paragraph about the two public notebooks, while the author's reply and the leaderboard identify the final 10-model solution as the 3rd-place submission; the sources leave a small ambiguity about whether that score belongs to the notebooks alone or the combined ensemble.
- The 1st-place write-up annotates Ensemble 2's private 0.9481 as "(3rd place)"; the inspected sources do not explain how that counterfactual rank was computed, and 0.9481 would slot below the actual 3rd-place 0.9484.
- The SIIM host page and the inventory/overview widgets report different participation counts; the difference is not explained [claim:participation-01].
- The reviewed sources do not document a re-release or extension of this competition; the closest documented lineage is the host comment pointing to the successor isic-2024-challenge on Kaggle [claim:successor-01].
- The 2nd-place write-up's author block and posting date did not render in the 2026-12-04 fetch; an author-observed 2026-12-07 render showed the author block (Ian Pan / vaillant) and citation block, but independent same-day re-verification was not established, so these remain author-observed and the posting date stays relative-only. Authorship was established at authoring time by the self-posted code link, the discussion listing naming Ian Pan (vaillant), and the repository's checkpoint dataset (vaillant/melanoma-checkpoints).
- The 4th-place write-up links no repository and does not state its hardware; the referenced public notebooks were not inspected.

This record was published after exact-head independent review (reviewer receipt in the frontmatter). No material corrections are known at publish time.