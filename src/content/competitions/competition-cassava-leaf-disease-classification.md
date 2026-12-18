---
schema_version: 1
id: competition-cassava-leaf-disease-classification
meta_kaggle_id: '13836'
slug: cassava-leaf-disease-classification
status: published
title: "Cassava Leaf Disease Classification"
summary: "Evidence map of this closed 2020 image-classification competition: three structured top-three solution records (1st/2nd/3rd place) plus inspected write-ups from 11th and 14th place, official competition materials, and two code repositories, centered on domain-specific pretraining, ensemble diversity, and test-time augmentation, with every score labeled by split and source."
short_summary: "Top cassava leaf-disease image solutions covering domain-specific pretraining, diverse ensembles, and TTA with split-labeled scores."
learning_goals:
  - "Compare how three top teams used (or skipped) domain-specific pretraining: a frozen CropNet checkpoint, a fine-tuned CropNet checkpoint, and ImageNet-weighted Vision Transformers."
  - "Practice reading split-labeled vision evidence: per-model CV, standalone public/private leaderboard tests, and verified final standings."
  - Understand how label noise, duplicate images across competitions, and external 2019 data complicated validation in a real competition.
  - Evaluate whether ensemble diversity and test-time augmentation paid off, per model, and why the two top systems disagreed about both.
learning_card:
  outcome: "Compare a frozen domain-specific checkpoint, a fine-tuned version of the same checkpoint, and a transformer ensemble that all reached the top three, and practice reading split-labeled vision scores without treating incompatible validation protocols as interchangeable."
  prerequisites:
    - "Fine-tune a pretrained convolutional network on a multiclass image task and explain why a domain-specific checkpoint can reduce the need for a large ensemble."
    - "Read public/private leaderboard and cross-validation scores with explicit split labels."
  actual_data_access:
    instructions: "For actual-data work, obtain authorized training images and train.csv from the official data page. Sign-in and rule acceptance may be required. Competition data is not bundled, and the competition is closed, so new submissions are no longer possible."
    url: https://www.kaggle.com/competitions/cassava-leaf-disease-classification/data
reviewed_by: review-cassava subagent qwen4-35b-a3b (policy-named Claude Sonnet unavailable)
reviewed_at: '2026-12-05'
kaggle_bible_completeness_level: 2
kaggle_bible_completeness_label: evidence-map
editorial_status: published
kaggle_slug: cassava-leaf-disease-classification
competition_url: https://www.kaggle.com/competitions/cassava-leaf-disease-classification
end_date: '2021-02-18'
coverage: reviewed
modalities:
  - image
tasks:
  - multiclass-classification
dataset_characteristics:
  - external-data
metrics:
  - id: categorization-accuracy
    name: Categorization Accuracy
    direction: maximize
    aggregation: "Fraction of scored test images whose predicted label matches the annotated disease class; higher is better. The official competition metadata names the evaluation algorithm 'Categorization Accuracy' with direction maximize; the final private score is computed on a held-out portion of the test set (the leaderboard page states approximately 69%)."
    source_id: source-cassava-official-meta
solution_ids:
  - solution-cassava-golddiggaz-1st
  - solution-cassava-devon-stanfield-2nd
  - solution-cassava-t0m-3rd
practice_ids:
  - practice-oof-ensembling
  - practice-model-comparison
source_ids:
  - source-cassava-official
  - source-cassava-data
  - source-cassava-rules
  - source-cassava-leaderboard
  - source-cassava-official-meta
  - source-cassava-1st
  - source-cassava-2nd
  - source-cassava-3rd
  - source-cassava-11th
  - source-cassava-14th
  - source-cassava-3rd-code
  - source-cassava-14th-code
  - source-cassava-2019-competition
claims:
  - id: task-01
    statement: "Cassava Leaf Disease Classification asks participants to classify each cassava leaf image into one of four disease categories or a fifth category indicating a healthy leaf; the competition was hosted by Makerere University AI Lab and is a code competition."
    kind: source-reported
    evidence:
      - source_id: source-cassava-official
        locator: "Overview description; Code Competition note"
        support_summary: "The official overview states the five-category task and marks the competition as a Code Competition."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official competition description."
    limitations: "The overview does not quantify per-class frequencies or image-quality variation."
  - id: metric-01
    statement: "The official evaluation algorithm is 'Categorization Accuracy' with direction maximize, per Kaggle's competition service metadata for competition 13836."
    kind: source-reported
    evidence:
      - source_id: source-cassava-official-meta
        locator: "evaluationAlgorithm field (name 'Categorization Accuracy', isMax true)"
        support_summary: "The official metadata endpoint names the evaluation algorithm and direction explicitly."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official metadata at access time; the rendered overview page did not expose an Evaluation section to the inspection tooling."
    limitations: "The metadata does not describe ties or partial credit; accuracy over five classes admits neither."
  - id: data-01
    statement: "The competition dataset comprises 21,367 labeled images collected during a regular survey in Uganda, mostly crowdsourced from farmers photographing their gardens and annotated by experts at the National Crops Resources Research Institute (NaCRRI) in collaboration with the Makerere University AI Lab."
    kind: source-reported
    evidence:
      - source_id: source-cassava-official
        locator: "Overview dataset description"
        support_summary: "The official overview states the image count and annotation provenance."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official description."
    limitations: "Exact train.csv row counts were not independently verified because competition data was not downloaded."
  - id: data-02
    statement: "The official data page lists training and test image folders, train.csv (image_id, label), sample_submission.csv, TFRecord variants, and a label-to-disease map, states 'Expect to see roughly 15,000 images in the test set', and reports a Data Explorer summary of 6.19 GB and 21.4k files."
    kind: source-reported
    evidence:
      - source_id: source-cassava-data
        locator: "Dataset description; Files; Data Explorer summary"
        support_summary: "The data page lists the files and the expected test-set size."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official data page at access time; viewing files required accepting the competition rules."
    limitations: "Per-file row counts and the exact test composition were not verified."
  - id: lb-split-01
    statement: "The official leaderboard page states that the private leaderboard is calculated with approximately 69% of the test data, and the competition service metadata marks the final leaderboard as verified."
    kind: source-reported
    evidence:
      - source_id: source-cassava-leaderboard
        locator: "Note above the standings table"
        support_summary: "The leaderboard page states the private-split percentage verbatim."
      - source_id: source-cassava-official-meta
        locator: "finalLeaderboardHasBeenVerified field (true) and leaderboardPercentage field (31, i.e. ~69% private)"
        support_summary: "The metadata marks the final leaderboard verified and reports a 31% public share, corroborating the leaderboard page's ~69% private statement."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Verified final standings."
    limitations: "The exact public/private image split was not published in the inspected sources."
  - id: rules-01
    statement: "The official rules allowed a maximum of 5 submissions per day and up to 2 final submissions for judging, capped teams at 5 members, and ran from November 19, 2020 to a final submission deadline of February 18, 2021 11:59 PM UTC; the competition service metadata marks kernel-only submissions (code competition)."
    kind: source-reported
    evidence:
      - source_id: source-cassava-rules
        locator: "Submission Limits (max 5 entries per day; up to 2 final submissions for judging); Team Limits (maximum team size 5); Competition Timeline (Start Date November 19, 2020; End Date / final submission deadline February 18, 2021 11:59 PM UTC)"
        support_summary: "The rules page states submission limits, team size, and the timeline verbatim; it is the primary source for every fact in this claim except the submission mode."
      - source_id: source-cassava-official-meta
        locator: "onlyAllowKernelSubmissions field (true)"
        support_summary: "The competition-service metadata marks the kernel-only (code competition) submission mode, which the rules page does not restate."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Historical rules; the competition is closed. The rules page is the primary source for the limits and timeline; the competition-service metadata is cited only for the kernel-only submission mode."
    limitations: "This summary is not legal advice; the full rules text governs."
  - id: rules-02
    statement: "The rules permitted external data only when it was publicly available to all participants at no cost, assigned a winner license of Open Source for winning submissions, and restricted competition data access to academic, research, and non-commercial use."
    kind: source-reported
    evidence:
      - source_id: source-cassava-rules
        locator: "Competition-Specific Terms: External Data (Section 7.C); Winner License; Data Access and Use"
        support_summary: "The rules page states the external-data condition, the open-source winner license, and the data-use restriction."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Historical rules; the competition is closed."
    limitations: "This summary is not legal advice; the full rules text governs."
  - id: prize-01
    statement: "The competition offered total prizes of $18,000 ($8,000 first, $4,000 second, $3,000 third) plus three $1,000 'TPU Star' prizes."
    kind: source-reported
    evidence:
      - source_id: source-cassava-rules
        locator: "Competition-Specific Terms: total prizes and leaderboard prizes"
        support_summary: "The rules page lists the prize structure."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Historical rules; the competition is closed."
    limitations: "Prize award conditions (e.g., code quality for TPU Stars) are not summarized here."
  - id: approach-1st-01
    statement: "The 1st-place team (golddiggaz) submitted an ensemble of four models — ResNeXt50_32x4d at 512x512, ViT-B/16 with ImageNet weights at 384x384, EfficientNet-B4 with NoisyStudent weights at 512x512, and Google's CropNet MobileNetV3 checkpoint used without additional fine-tuning — blended by staged probability averaging, following an explicit strategy of testing many diverse models rather than highly tuned ones."
    kind: source-reported
    evidence:
      - source_id: source-cassava-1st
        locator: "Summary; model configuration sections; ensembling paragraph"
        support_summary: "The write-up names the four ensemble members, the no-fine-tuning decision for CropNet, the staged averaging, and the diversity-first strategy."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Author-reported; single-competition report."
    limitations: "Per-component contributions are not fully isolated."
  - id: result-1st-01
    statement: "The 1st-place authors report a final public score of 91.36% and private score of 91.32%, and standalone leaderboard tests of 89.4%/89.5% (EfficientNet-B4), 89.5%/89.4% ('MobileNet'), and approximately 89.0%/88.8% (ViT)."
    kind: source-reported
    evidence:
      - source_id: source-cassava-1st
        locator: "Summary score sentences"
        support_summary: "The write-up states the final and standalone scores explicitly."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Author-reported."
    limitations: "The write-up does not state whether the 'MobileNet' standalone test used the CropNet checkpoint; no standalone ResNeXt test is reported."
  - id: rank-1st-01
    statement: "The official final leaderboard lists team golddiggaz (hiarsl, jannish, sebastiangnther) at rank 1 with a private score of 0.9132 after 131 entries."
    kind: source-reported
    evidence:
      - source_id: source-cassava-leaderboard
        locator: "Rank 1 row of the final standings table"
        support_summary: "The leaderboard row gives rank, team, members, score, and entry count."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Verified final standings."
    limitations: "The leaderboard does not decompose the ensemble."
  - id: approach-2nd-01
    statement: "The 2nd-place entrant (Devon Stanfield) fine-tuned Google's CropNet MobileNetV3 cassava checkpoint (TensorFlow Hub cassava_disease_V1/2) on a TPU with minimal resize/rescale preprocessing, extended the training labels from 5 to 6 to match the model's 'background' output class, and used EarlyStopping and ReduceLROnPlateau callbacks that cut training off around 30 epochs."
    kind: source-reported
    evidence:
      - source_id: source-cassava-2nd
        locator: "Approach paragraphs"
        support_summary: "The write-up describes the checkpoint, TPU setup, label extension, preprocessing, and callbacks."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Author-reported; single-competition report."
    limitations: "The write-up does not state whether the whole network or only added layers were fine-tuned, and no augmentation strategy is described."
  - id: result-2nd-01
    statement: "The 2nd-place author reports a public score of 0.9025 (660th on the public leaderboard) and surprise at placing 2nd overall; the official final leaderboard confirms rank 2 with a private score of 0.9043 after only 3 entries."
    kind: source-reported
    evidence:
      - source_id: source-cassava-2nd
        locator: "Closing paragraph"
        support_summary: "The write-up states the public score, public rank, and the author's self-description."
      - source_id: source-cassava-leaderboard
        locator: "Rank 2 row of the final standings table"
        support_summary: "The leaderboard confirms rank 2, private score, and entry count."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Public score author-reported; private score and rank from verified standings."
    limitations: "The large public-to-final rank difference reflects the competition's shakeup and is not explained by the write-up."
  - id: approach-3rd-01
    statement: "The 3rd-place entrant (T0m) submitted an ensemble of three Vision Transformer models: vit_base_patch16_384 at 384x384 with 5x TTA (best single model, public 0.9059 / private 0.9028), two vit_base_patch16_224 variants adapted to 448x448 by splitting each augmented image into four 224x224 parts with attention-weighted averaging and a Multi-Dropout Linear head, combined by weighted averaging (public 0.9075 / private 0.9028), trained with 5-fold StratifiedKFold on '2020 & 2019 data'."
    kind: source-reported
    evidence:
      - source_id: source-cassava-3rd
        locator: "Summary; 'Model' section; 'Some Settings' section"
        support_summary: "The write-up lists the three models, their scores, the 448x448 adaptation, the weighted average, and the fold/data settings."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Author-reported; a 2021-03-02 update corrects that vit_base_patch16_384's final layer is a simple linear, not multi-drop."
    limitations: "The '2019 data' is not further defined in the write-up, and the pattern A/B weight calculations are not documented."
  - id: rank-3rd-01
    statement: "The official final leaderboard lists team T0m (tomyanabe) at rank 3 with a private score of 0.9028 after 244 entries."
    kind: source-reported
    evidence:
      - source_id: source-cassava-leaderboard
        locator: "Rank 3 row of the final standings table"
        support_summary: "The leaderboard row gives rank, team, score, and entry count."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Verified final standings."
    limitations: "The leaderboard does not decompose the ensemble."
  - id: approach-14th-01
    statement: "The 14th-place team (Mean Predictors) built a stacking ensemble of 33 CNN/ViT base models plus 2 'special' EfficientNets with a LightGBM meta-model trained on out-of-fold hard-label features (the top-4 predicted classes per base model), reaching 0.9067 CV against 0.8995 for the best single model and 0.9040 for a simple majority vote; to fit the 9-hour submission limit they used single-fold base weights, scored 0.9036 on the public leaderboard (outside the medal zone), and trusted their CV to submit a private score of 0.9016 for rank 14."
    kind: source-reported
    evidence:
      - source_id: source-cassava-14th
        locator: "Solution summary; Training; Architectures; Ensembling sections"
        support_summary: "The write-up documents the stacking design, the CV comparisons, the single-fold decision, and the trust-CV choice."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Author-reported; single-competition report."
    limitations: "The write-up does not report per-model CV values or the meta-model's feature-importance analysis."
  - id: rank-14th-01
    statement: "The official final leaderboard lists team Mean Predictors (kozodoi, lizzzi1) at rank 14 with a private score of 0.9016 after 170 entries."
    kind: source-reported
    evidence:
      - source_id: source-cassava-leaderboard
        locator: "Rank 14 row of the final standings table"
        support_summary: "The leaderboard row gives rank, team, members, score, and entry count."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Verified final standings."
    limitations: "The leaderboard does not decompose the ensemble."
  - id: data-curation-01
    statement: "The 14th-place team validated on stratified 5-fold CV over the 2020 data, augmented training with the 2019 competition's labeled data plus up to 20% of its unlabeled data (pseudo-labeled with their best models), removed duplicates using image hashes and DBSCAN on image embeddings, and handled label noise by flipping or removing up to 10% of OOF-flagged wrong images; some base models were pretrained on the PlantVillage dataset and others started from ImageNet weights."
    kind: source-reported
    evidence:
      - source_id: source-cassava-14th
        locator: "Solution summary bullets; Validation; Data sections; Architectures paragraph"
        support_summary: "The write-up lists the fold scheme, the 2019 augmentation, the deduplication methods, the label-noise handling, and the pretraining sources."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Author-reported; thresholds are the team's own choices."
    limitations: "The exact duplicate counts and flagged-image counts are not published."
  - id: external-data-01
    statement: "Several 2020-competition teams used images from the earlier 2019 'Cassava Disease Classification' competition (9,436 labeled and 12,595 unlabeled images, FGVC6 workshop at CVPR 2019) as external training or augmentation data; the 11th-place team describes a '2019+2020 dataset' with duplicates removed via community notebooks, and the 14th-place team added 2019 labeled and pseudo-labeled unlabeled images; the competition rules permitted this because the 2019 data was publicly available to all participants at no cost."
    kind: source-reported
    evidence:
      - source_id: source-cassava-2019-competition
        locator: "Dataset description"
        support_summary: "The 2019 competition page states the image counts and workshop context."
      - source_id: source-cassava-11th
        locator: "'In my part' dataset bullets"
        support_summary: "The 11th-place write-up states the combined dataset and the duplicate-removal notebooks."
      - source_id: source-cassava-14th
        locator: "Solution summary Data bullets"
        support_summary: "The 14th-place write-up states the 2019 labeled and unlabeled augmentation."
      - source_id: source-cassava-rules
        locator: "Competition-Specific Terms: External Data (Section 7.C)"
        support_summary: "The rules permit external data only when publicly available at no cost."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Author-reported usage; the rules condition is official."
    limitations: "The overlap between 2019 and 2020 images is documented by community notebooks but not quantified in the official sources inspected here."
  - id: tta-01
    statement: "Test-time augmentation effects were model-dependent across the reviewed sources: the 11th-place team found TTA consistently decreased CV for their SE-ResNeXt50 while increasing it for EfficientNet-B5 on both CV and leaderboard, and excluded TTA for the SE-ResNeXt50 member; the 1st-place team applied patch-based TTA to EfficientNet-B4 only; the 3rd-place team used 5x TTA for all three ViT models; the 14th-place team averaged over four flipped/transposed images."
    kind: source-reported
    evidence:
      - source_id: source-cassava-11th
        locator: "TTA discussion paragraph"
        support_summary: "The write-up reports the per-model TTA CV/LB effect and the resulting design choice."
      - source_id: source-cassava-1st
        locator: "EfficientNet-B4 inference bullet"
        support_summary: "The write-up describes patch TTA for B4 and validation-style inference for other models."
      - source_id: source-cassava-3rd
        locator: "'Model' section TTA entries"
        support_summary: "The write-up lists 5x TTA for all three ViT models."
      - source_id: source-cassava-14th
        locator: "Solution summary TTA bullet"
        support_summary: "The write-up states four-image flip/transpose TTA averaging."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Author-reported per-model observations within each team."
    limitations: "The sources do not establish a general rule for when TTA helps; effects were model- and competition-specific."
  - id: cv-lb-01
    statement: "Validation-leaderboard misalignment was documented by two teams: the 14th-place team trusted CV (0.9067 stacking) despite a public score of 0.9036 'outside of the medal zone' and rose to rank 14 on the private split, attributing the need to label noise and the metric; the 11th-place team reported CV of 0.905-0.906 on the 2020 dataset that was 'not aligned with LB' and advised trusting leak-free CV."
    kind: source-reported
    evidence:
      - source_id: source-cassava-14th
        locator: "Ensembling section closing paragraph"
        support_summary: "The write-up states the trust-CV decision and its rationale."
      - source_id: source-cassava-11th
        locator: "'Trust CV or LB?' section"
        support_summary: "The write-up states the CV range and the misalignment observation."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Author-reported; both teams' CV protocols differ, so their CV values are not directly comparable."
    limitations: "Neither source establishes why CV diverged from the leaderboard on this competition."
  - id: cropnet-concern-01
    statement: "Commenters on the 2nd-place write-up questioned whether the Makerere AI Lab's CropNet pretraining included the private test set, with one commenter pointing to a related discussion; the write-up and the inspected official sources do not resolve the question."
    kind: source-reported
    evidence:
      - source_id: source-cassava-2nd
        locator: "Comment thread (eschibli, chankhavu, sparakhin replies)"
        support_summary: "The comment thread contains the leakage question and a pointer to the related discussion; no resolution appears in the inspected page."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Community speculation recorded on the write-up page."
    limitations: "Whether the CropNet pretraining data overlapped the private test set was not established by any source inspected for this guide. Retained-with-note (2026-12-07, contradiction triage #155): treated as permanently open on the currently available evidence — the 2nd-place write-up and its comment thread, the inspected official sources, and the other reviewed reports do not document the CropNet / Makerere AI Lab pretraining corpus or any test-set overlap, and no author or host answer exists. The concern stays visible as an open question; it is not averaged away or dismissed."
  - id: failure-1st-01
    statement: "The 1st-place team documented that a gradient-boosted-tree stack on top of their model predictions, including additional features such as prediction entropy, did not generalize well enough and was abandoned."
    kind: source-reported
    evidence:
      - source_id: source-cassava-1st
        locator: "Paragraph beginning 'One thing which didn't work out'"
        support_summary: "The write-up explicitly reports the failed GBM stacking experiment."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Authors' report; experiment details not documented."
    limitations: "No quantitative comparison between the GBM stack and the final blending is provided."
  - id: loss-1st-01
    statement: "The 1st-place team documented per-model loss functions: ResNeXt50_32x4d used CrossEntropyLoss with default parameters; ViT-B/16 used Bit Tempered Logistic Loss (t1 = 0.8, t2 = 1.4) with a label smoothing factor of 0.06; EfficientNet-B4 used Sigmoid Focal Loss with Label Smoothing (Gamma = 2.0, alpha = 0.25, label smoothing factor 0.1)."
    kind: source-reported
    evidence:
      - source_id: source-cassava-1st
        locator: "Detailed model-configuration bullets for ResNeXt, ViT, and EfficientNet-B4"
        support_summary: "The write-up lists each model's loss function and smoothing parameters verbatim."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Author-reported configuration; the write-up does not state whether these choices were ablated."
    limitations: "No quantitative comparison between the loss functions is provided."
  - id: failure-11th-01
    statement: "The 11th-place team tried pseudo-labeling on the 2019 test data and extraimage data (after duplicate removal); it produced better CV but a worse leaderboard, which the author attributed to a probable data leak from using the averaged probabilities of the five folds ('may bring in leak info. between folds'); the technique was dropped due to the time limit."
    kind: source-reported
    evidence:
      - source_id: source-cassava-11th
        locator: "'In my part' → Dataset bullets"
        support_summary: "The write-up states the pseudo-labeling experiment, the CV/LB direction, the suspected fold-leakage mechanism, and the abandonment verbatim."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Author-reported; no quantitative CV/LB deltas are given for the pseudo-labeling experiment."
    limitations: "The leakage explanation is the author's hypothesis ('probably because of data leak'), not a verified mechanism."
  - id: failure-11th-02
    statement: "The 11th-place team tried self-knowledge distillation with soft labels; it improved CV by 0.003 but decreased the leaderboard by 0.001-0.002 (about -0.0015 on the private leaderboard compared with hard labels), and it was not chosen as the final submission."
    kind: source-reported
    evidence:
      - source_id: source-cassava-11th
        locator: "'In my part' → Dataset bullets"
        support_summary: "The write-up states the distillation deltas on CV and leaderboard verbatim."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Author-reported; the write-up elsewhere notes a teammate used the soft-label (skd) pipeline for the ViT member."
    limitations: "The exact CV protocol behind the deltas is not documented."
  - id: submission-3rd-01
    statement: "In a comment thread, the 3rd-place author reports that the second selected submission was a ViT-only ensemble with label smoothing alpha=0.2, scoring public 0.9068 and private 0.9005, and states it was not good on the private leaderboard."
    kind: source-reported
    evidence:
      - source_id: source-cassava-3rd
        locator: "Comment thread reply about the 2nd selected submission"
        support_summary: "The author's comment gives the composition and both scores of the alternate submission."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Author-reported in a comment thread."
    limitations: "Composition details beyond 'ViT only' are not given."
  - id: compute-14th-01
    statement: "To fit all 33+2 base models into the 9-hour submission limit, the 14th-place team used only single-fold weights for each base model; the final inference took 8 hours and scored 0.9016 on the private leaderboard a few hours before the deadline."
    kind: source-reported
    evidence:
      - source_id: source-cassava-14th
        locator: "Ensembling section"
        support_summary: "The write-up states the single-fold decision, the 9-hour limit, the 8-hour inference, and the resulting private score verbatim."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Author-reported."
    limitations: "The write-up lists test-time augmentation (four-image flip/transpose averaging) among the augmentation settings but does not break out how much of the 8-hour inference budget TTA consumed."
  - id: lesson-01
    statement: "Domain-specific pretraining reshaped the outcome of this competition: the simplest documented system — a fine-tuned CropNet checkpoint with three submissions — reached rank 2, while the rank-1 ensemble attributed a significant boost to diversity that included the same cassava-specific checkpoint used frozen. The reviewed reports do not isolate how much of either result is due to pretraining versus ensembling, and the checkpoint's provenance is unresolved."
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - solution-cassava-devon-stanfield-2nd#approach-01
      - solution-cassava-golddiggaz-1st#pretrain-01
      - solution-cassava-golddiggaz-1st#result-01
    reproduction_ids: []
    conditions: "Applies to image competitions where a task-specific pretrained checkpoint is publicly available; the inference is drawn from three top-three reports on one competition."
    limitations: "Does not establish causality; the CropNet pretraining provenance question is unresolved, and no ablation isolates the checkpoint's contribution."
  - id: lesson-02
    statement: "Documented top-11 systems repeatedly favored model diversity over deep tuning: the 1st-place team explicitly chose diverse models over highly tuned ones, the 11th-place team attributed its gold zone to 'the diversity of our models' across four different training pipelines, and the 14th-place team injected diversity across 35 models and pretraining sources; meanwhile the 14th-place team's fitted LightGBM stack was their best CV yet still finished 14th, and the 3rd-place team reached the top with an architecturally focused ViT trio."
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - solution-cassava-golddiggaz-1st#approach-01
    reproduction_ids: []
    conditions: "Synthesis across five write-ups on one competition; intended as a hypothesis for future vision competitions, not a measured law."
    limitations: "Does not establish that diversity beats tuning in general; the 3rd-place result shows architectural focus can also reach the top, and no source runs a controlled diversity ablation."
  - id: experiment-01
    statement: "Suggested first experiment (editorial design, not measured): on a frozen stratified 5-fold split of the 2020 training images, fine-tune the CropNet cassava_disease_V1/2 checkpoint and compare it against one generic ImageNet-weight backbone (for example EfficientNet-B4 NoisyStudent) under identical augmentation and test-time augmentation; stopping criterion: if the domain-pretrained fine-tune does not beat the generic baseline CV by more than fold-to-fold variation, do not add ensemble complexity before re-validating on a second split. This mirrors the documented contrast between the 2nd-place single-model system and the 1st-place ensemble."
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - solution-cassava-devon-stanfield-2nd#approach-01
      - solution-cassava-golddiggaz-1st#cv-01
    reproduction_ids: []
    conditions: "Applies when the domain-specific checkpoint is available and the competition data can be split cleanly; assumes comparable compute for both baselines."
    limitations: "Editorial design; not executed here, no measured outcome, and the CropNet provenance question could invalidate part of the comparison if the checkpoint saw test-like data."
  - id: gaps-01
    statement: "The inventory hint for this competition references 'CassavaNet-style weights'; no inspected source mentions a model or checkpoint by that name. The domain-specific pretraining documented in the reviewed sources is Google's CropNet cassava_disease_V1/2 checkpoint (used by the 1st- and 2nd-place teams) and PlantVillage pretraining (reported by the 14th-place team)."
    kind: editorial-inference
    evidence:
      - source_id: source-cassava-1st
        locator: "CropNet section"
        support_summary: "The 1st-place write-up names CropNet as the cassava-specific checkpoint."
      - source_id: source-cassava-2nd
        locator: "Approach paragraphs"
        support_summary: "The 2nd-place write-up names the same CropNet checkpoint."
      - source_id: source-cassava-14th
        locator: "Architectures paragraph"
        support_summary: "The 14th-place write-up names PlantVillage pretraining among its base models."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Based on the sources inspected for this guide on 2026-12-04; absence claims are limited to that corpus."
    limitations: "A 'CassavaNet' model could exist in unreviewed sources; the hint remains unverified rather than refuted."
---

# Cassava Leaf Disease Classification

Cassava Leaf Disease Classification (Kaggle id 13836) ran from November 2020 to February 2021 and asked participants to classify photos of cassava leaves — a staple food crop across Sub-Saharan Africa — into four disease categories or a healthy fifth category. It is a useful study case for advanced vision participants because the top of the leaderboard splits into two distinct philosophies: a large diverse ensemble built around a cassava-specific pretrained checkpoint, and a single fine-tuned version of that same checkpoint with only three submissions. The competition is closed, so all scores below are historical, and every number is labeled with its split and source.

## At a glance

The task is five-class image classification on roughly 21,000 farmer-taken photos with expert annotations [claim:task-01] [claim:data-01], scored by Categorization Accuracy (maximize) [claim:metric-01] on a private split covering approximately 69% of the test set [claim:lb-split-01]. The reviewed evidence supports three bounded lessons:

1. Domain-specific pretraining reshaped the outcome: a fine-tuned CropNet checkpoint placed 2nd with three submissions, while the winning ensemble attributed a significant boost to including the same checkpoint frozen [claim:lesson-01].
2. Documented top systems favored diversity over deep tuning, but architectural focus (a ViT trio) also reached the top [claim:lesson-02].
3. CV–leaderboard misalignment was real and documented by two teams; trusting leak-free CV was the stated survival strategy [claim:cv-lb-01].

**Coverage:** reviewed. Three structured solution records exist (1st, 2nd, 3rd place). Five independently authored write-ups were inspected in full (ranks 1, 2, 3, 11, 14), two code repositories were inspected, and the official overview, data, rules, leaderboard, and competition metadata were opened and reviewed. No reproduction was attempted; the 11th- and 14th-place write-ups inform the evidence summary but are not promoted to solution records in this guide.

**Suggested first experiment:** see the dedicated section below; it is an editorial design, not a measured result.

## Problem, data, and evaluation

**Task and metric.** Each test image must receive one of five labels (four diseases plus healthy) [claim:task-01]. Kaggle's official competition metadata names the evaluation algorithm "Categorization Accuracy" with direction maximize [claim:metric-01]; the rendered overview page did not expose a separate Evaluation section to the inspection tooling, so the metadata endpoint is registered as the metric source. Submissions were kernel-only (code competition) [claim:rules-01].

**Data.** The training set comprises 21,367 labeled images from a regular survey in Uganda, crowdsourced from farmers and annotated by NaCRRI experts with the Makerere University AI Lab [claim:data-01]. The data page lists image folders, `train.csv`, `sample_submission.csv`, TFRecord variants, and a label map, and states that roughly 15,000 test images were expected [claim:data-02]. Exact row counts were not independently verified because competition data was not downloaded. Duplicate images across the 2020 and 2019 competitions are documented by community notebooks and were handled by several teams [claim:external-data-01]. No official grouping structure (e.g., per-farm splits) is documented in the inspected sources.

**Leaderboard split.** The private leaderboard is calculated with approximately 69% of the test data [claim:lb-split-01], which is why public scores were a weak guide to final placement — the 2nd-place entrant sat 660th publicly at 0.9025 and finished 2nd [claim:result-2nd-01].

**Rules and prizes.** Up to 5 submissions per day, at most 2 final submissions, teams of at most 5, deadline February 18, 2021 [claim:rules-01]. External data was permitted only when publicly available to all participants at no cost [claim:rules-02], which is the clause under which the 2019 competition data was used. Prizes totaled $18,000 plus three $1,000 TPU Star prizes [claim:prize-01].

## Validation strategy

The documented systems used incompatible validation protocols, so their CV values are not directly comparable:

- **golddiggaz (1st):** every model trained with 5-fold CV on a shared data partition; ResNeXt50 for 15 epochs (best validation-accuracy model), ViT-B/16 for 10 epochs (best model per fold), EfficientNet-B4 for 20 epochs with early stopping and best-epoch restoration plus a final 14-epoch run on all data. Fold stratification is not stated. The ensemble combination was selected by CV score, accepting that other combinations sometimes scored slightly better publicly.
- **Devon Stanfield (2nd):** no validation split or CV is reported; training relied on EarlyStopping and ReduceLROnPlateau callbacks and three leaderboard submissions. This is an explicit unknown, not evidence that validation was sound.
- **T0m (3rd):** 5-fold StratifiedKFold on "2020 & 2019 data"; simple augmentation was chosen because larger images and richer augmentation were judged to overfit; a 2021-03-02 update corrected a final-layer description after finding a bug during verification.
- **Mean Predictors (14th):** stratified 5-fold CV on the 2020 data; training folds were deduplicated (hashes plus DBSCAN on embeddings) and label-noise-flagged (flip or remove up to 10% of OOF-flagged wrong images); the team explicitly trusted CV over the public leaderboard [claim:cv-lb-01].
- **Overfit? (11th):** reported CV of 0.905–0.906 on the 2020 dataset "not aligned with LB"; found that averaging probabilities across 5 folds for pseudo-labeling may leak information between folds [claim:cv-lb-01] [claim:failure-11th-01].

Leakage boundaries mattered twice in the reviewed sources: the pseudo-labeling fold-averaging concern above, and the unresolved question of whether CropNet's pretraining included the private test set [claim:cropnet-concern-01]. The repository's canonical practice pages on validation checks and leakage boundaries cover both patterns; cross-linking them from this record is future work (see Unresolved questions).

## Top-solution comparison

The site renders the comparison table from the three solution records; in prose, the three top-three systems disagree on almost every axis:

| Axis | golddiggaz (1st) | Devon Stanfield (2nd) | T0m (3rd) |
| --- | --- | --- | --- |
| System | 4-model diverse ensemble | single fine-tuned CropNet | 3-model ViT ensemble |
| Domain-specific pretraining | CropNet used frozen | CropNet fine-tuned | none reported (ImageNet/timm weights) |
| Backbone diversity | CNN + CNN + CNN + ViT | one CNN | ViT only |
| TTA | B4 patch TTA | none | 5x TTA on all models |
| Validation | 5-fold CV, shared partition, CV-selected blend | none reported | 5-fold StratifiedKFold |
| Entries | 131 | 3 | 244 |
| Official private score | 0.9132 [claim:rank-1st-01] | 0.9043 [claim:result-2nd-01] | 0.9028 [claim:rank-3rd-01] |

Where they agree: all three top systems leaned on pretrained weights, and the private split punished public-score overfitting (the 2nd-place model was 660th publicly). Where they differ: the 1st-place team spent 131 entries searching for diverse members including the cassava-specific checkpoint, while the 2nd-place team submitted one fine-tuned CropNet three times and still placed 2nd. The 3rd-place team shows a third path — architectural focus (ViT only) with heavy TTA — reaching 0.9028. The 11th- and 14th-place write-ups (not promoted to solution records in this guide) add the stacking and per-model TTA evidence summarized below.

## Decisive techniques and evidence

**Domain-specific pretraining (CropNet).** Google's CropNet MobileNetV3 checkpoint (TensorFlow Hub `cassava_disease_V1/2`) appears in both the 1st- and 2nd-place systems, used differently: frozen in the 1st-place ensemble (with 512x512 images center-cropped before the model's 224x224 rescale), fine-tuned with a 6-class "background" extension in the 2nd-place system [claim:approach-1st-01] [claim:approach-2nd-01]. The 1st-place authors credit a discussion post by hengck23 for finding it and conclude it "brought a lot of diversity to our ensemble" even though it was not the best standalone model [claim:lesson-01]. The 14th-place team's base models mixed PlantVillage and ImageNet pretraining [claim:data-curation-01]. Condition and limit: the checkpoint's provenance — and whether its pretraining saw test-like images — is unresolved [claim:cropnet-concern-01].

**Ensemble diversity versus fitted stacking.** The 1st-place strategy was explicitly "test as many models as possible and spend less time on fine-tuning" [claim:approach-1st-01]; their blending was staged probability averaging (ViT + ResNeXt averaged, then summed with B4 and CropNet). A gradient-boosted-tree stack on model outputs failed to generalize [claim:failure-1st-01]. The 14th-place team went further and fit a LightGBM meta-model on out-of-fold hard-label features, reaching 0.9067 CV (vs 0.8995 best single, 0.9040 majority vote) but finishing 14th [claim:approach-14th-01] [claim:rank-14th-01]. The 11th-place team reported that removing any one of their four models cost the win [claim:lesson-02]. These are ingredients from combined systems, not isolated ablations.

**Test-time augmentation is model-dependent.** The 11th-place team measured TTA decreasing CV for SE-ResNeXt50 while increasing it for EfficientNet-B5, on both CV and leaderboard, and dropped TTA for the former [claim:tta-01]. The 1st-place team applied patch TTA (four overlapping 512px crops from 800x600 images, two augmentations per patch plus two center-crop patches, averaged) to B4 only; the 3rd-place team used 5x TTA on every ViT; the 14th-place team averaged four flipped/transposed images [claim:tta-01]. No source establishes a general TTA rule.

**Data curation under noise.** The 14th-place pipeline is the most fully documented: deduplication by hash and DBSCAN, label-noise flipping/removal for up to 10% of OOF-flagged images, and 2019-competition augmentation (labeled plus up to 20% pseudo-labeled unlabeled) [claim:data-curation-01] [claim:external-data-01]. The 11th-place team independently removed duplicates and tried pseudo-labeling (better CV, worse LB) and self-knowledge distillation (CV +0.003, LB −0.001 to −0.002) [claim:failure-11th-01] [claim:failure-11th-02].

**Label smoothing and loss variants.** The 3rd-place team's pattern-B ViT used label smoothing 0.01 (private 0.8952 vs pattern A's 0.8990), while their second selected submission — a ViT-only ensemble — used smoothing 0.2 and scored public 0.9068 but only 0.9005 privately [claim:submission-3rd-01]; the 1st-place team documented per-model losses: plain CrossEntropyLoss for ResNeXt50, Bit Tempered Logistic Loss (t1 = 0.8, t2 = 1.4) with smoothing 0.06 for ViT-B/16, and Sigmoid Focal Loss (Gamma = 2.0, alpha = 0.25) with smoothing 0.1 for EfficientNet-B4 [claim:loss-1st-01]. These are single-team observations, not a controlled comparison.

## Unsuccessful approaches

Documented only, with conditions from the sources:

- **Gradient-boosted-tree stack on model predictions** (1st-place team): abandoned because it did not generalize well enough; features included prediction entropy; no quantitative comparison published [claim:failure-1st-01].
- **Large-image EfficientNet / SE-ResNeXt variants** (3rd-place team): dropped early because larger images improved CV but were judged to overfit; CV values not published.
- **DeiT as the ensemble backbone** (3rd-place team): tried late without enough tuning time; could not beat ViT.
- **Pseudo-labeling** (11th-place team): tried on the 2019 test data and extraimage data after duplicate removal; produced better CV but a worse leaderboard, which the author attributed to a probable fold-leakage from averaging probabilities across the five folds; dropped due to the time limit [claim:failure-11th-01].
- **Self-knowledge distillation** (11th-place team): soft-label distillation improved CV by 0.003 but decreased the leaderboard by 0.001–0.002 (about −0.0015 on the private leaderboard compared with hard labels); not chosen as the final submission [claim:failure-11th-02].

This is not an exhaustive list of failures; the reviewed sources document only what their authors chose to report.

## Compute and reproducibility

- **golddiggaz (1st):** training notebooks are titled GPU (ResNeXt50) and TPU (ViT, EfficientNet-B4); no accelerator models, counts, memory, or runtimes are reported [solution-cassava-golddiggaz-1st, resource records `run-resnext-gpu`, `run-vit-tpu`, `run-efficientnet-b4-tpu`]. Inference used cached TF Hub models for offline submission.
- **Devon Stanfield (2nd):** trained on a Kaggle TPU; TPU inference was disallowed and inference had no internet access, so weights and a cached TF Hub layer were saved to datasets and reloaded by the inference notebook.
- **T0m (3rd):** no hardware is reported; the resource record is marked unknown. The GitHub repository (inspected 2026-12-04, head commit `180c8c3`, 2021-03-04) contains the pipeline but declares no license.
- **Mean Predictors (14th):** fitting 33+2 models into the 9-hour submission limit required using single-fold base weights; inference took 8 hours [claim:compute-14th-01] [claim:approach-14th-01]. The write-up lists TTA (four-image flip/transpose averaging) among the augmentation settings but does not break out TTA's share of the 8-hour inference budget [claim:compute-14th-01]. Their MIT-licensed repository (inspected 2026-12-04, head commit `5b325fb`, 2022-09-04) includes a `pretraining/` directory; note that its README quotes "test accuracy of 91.06%", which does not match the official 0.9016 entry — an unresolved discrepancy that is not treated as leaderboard evidence.
- **Reproduction status:** code-available only; nothing was executed for this guide. Historical 2021 notebooks and repositories likely have dependency drift (TF Hub caching, timm versions, CUDA/TPU runtimes), and competition data requires accepting the rules to download.

## Suggested first experiment

Editorial design, not measured [claim:experiment-01]: on a frozen stratified 5-fold split of the 2020 training images, fine-tune the CropNet `cassava_disease_V1/2` checkpoint and compare it against one generic ImageNet-weight backbone (for example EfficientNet-B4 NoisyStudent) under identical augmentation and TTA. Stopping criterion: if the domain-pretrained fine-tune does not beat the generic baseline CV by more than fold-to-fold variation, do not add ensemble complexity before re-validating on a second split. This experiment is designed to reproduce the documented 2nd-versus-1st contrast cheaply, and it would be invalidated as evidence if the CropNet checkpoint's pretraining included test-like data.

## Transferable lessons and limits

What a participant in a future vision competition could test: (a) whether a task-specific pretrained checkpoint exists and outperforms generic pretraining on a frozen split before investing in ensembles [claim:lesson-01]; (b) whether TTA helps per model rather than per system [claim:tta-01]; (c) whether duplicate images across related competitions and label noise distort CV [claim:data-curation-01] [claim:cv-lb-01]. Likely failure modes: assuming a public checkpoint is clean (the CropNet provenance question [claim:cropnet-concern-01]), trusting CV without checking for fold leakage (the 11th-place pseudo-labeling case), and reading public leaderboard movement as final placement [claim:lb-split-01]. A disconfirming experiment for lesson 01: run the same frozen-split comparison with a domain-pretrained checkpoint whose provenance is verifiably disjoint from the test set; if the advantage disappears, the documented gains were partly leakage artifacts.

Linked canonical practices for related reading: [aligned OOF ensembling](/practices/ensemble-from-oof/) and [model comparison](/practices/model-comparison/); their evidence registries are maintained independently of this guide. Further cross-links (validation checks, leakage-fit boundaries) remain future work. Competition-specific tricks (CropNet's 224-vs-512 center-crop handling, the 448x448 ViT split adaptation) should not be assumed to transfer.

## Unresolved questions

1. Did the CropNet / Makerere AI Lab pretraining include the private test set? Community question raised on the 2nd-place write-up; unresolved in all inspected sources. Retained-with-note (2026-12-07, contradiction triage #155): permanently open on current evidence — no inspected source documents the pretraining corpus or a test-set overlap; kept visible, not averaged or dismissed [claim:cropnet-concern-01].
2. Which 2019 images did the 3rd-place team use, and how much overlap existed between the 2019 and 2020 image sets? Community notebooks document duplicates but no inspected official source quantifies the overlap [claim:external-data-01].
3. Did the 1st-place team's "MobileNet" standalone test use the CropNet checkpoint? The write-up does not say [claim:result-1st-01].
4. Why did CV diverge from leaderboard results for the 11th- and 14th-place teams? Neither source establishes a mechanism [claim:cv-lb-01].
5. What explains the 14th-place repository README's "91.06%" figure versus the official 0.9016 private entry? Unresolved; not used as evidence.
6. The inventory hint's reference to "CassavaNet-style weights" is not corroborated by any inspected source; the documented domain-specific pretraining is CropNet and PlantVillage [claim:gaps-01].
7. Exact `train.csv` row counts and the precise public/private image split were not independently verified (data not downloaded) [claim:data-02] [claim:lb-split-01].
8. Related practices (`practice-oof-ensembling`, `practice-model-comparison`) are linked for reader navigation; deeper evidence-registry integration for CV–leaderboard misalignment (`practice-validation-checks`) and pseudo-labeling/pretraining-provenance (`practice-leakage-boundaries`) remains future work.

## Sources, gaps, and corrections

All sources were opened and inspected on 2026-12-04. Official Kaggle pages are JavaScript-rendered and were inspected through the r.jina.ai rendering proxy (access method recorded per source); the competition metadata came from Kaggle's official competition service endpoint; repositories were inspected through the GitHub REST API and raw files.

- [Official overview](https://www.kaggle.com/competitions/cassava-leaf-disease-classification) — `source-cassava-official`, accessible, reviewed.
- [Official data page](https://www.kaggle.com/competitions/cassava-leaf-disease-classification/data) — `source-cassava-data`, accessible, reviewed.
- [Official rules](https://www.kaggle.com/competitions/cassava-leaf-disease-classification/rules) — `source-cassava-rules`, accessible, reviewed.
- [Official final leaderboard](https://www.kaggle.com/competitions/cassava-leaf-disease-classification/leaderboard) — `source-cassava-leaderboard`, accessible, reviewed.
- [Official competition metadata (API)](https://www.kaggle.com/api/i/competitions.CompetitionService/GetCompetition?competitionName=cassava-leaf-disease-classification) — `source-cassava-official-meta`, accessible, reviewed.
- [1st-place write-up (golddiggaz)](https://www.kaggle.com/competitions/cassava-leaf-disease-classification/writeups/golddiggaz-1st-place-solution) — `source-cassava-1st`, accessible, reviewed; authorship verified via the leaderboard's write-up link to rank-1 team members and the notebooks inside the write-up (the rendered page has no author block).
- [2nd-place write-up (Devon Stanfield)](https://www.kaggle.com/competitions/cassava-leaf-disease-classification/writeups/devon-stanfield-2nd-place-summary-of-approach) — `source-cassava-2nd`, accessible, reviewed; authorship verified via the leaderboard's write-up link to the rank-2 team and the devonstanfield notebooks inside.
- [3rd-place write-up (T0m)](https://www.kaggle.com/competitions/cassava-leaf-disease-classification/writeups/t0m-3rd-place-solution) — `source-cassava-3rd`, accessible, reviewed; authorship confirmed from the page's Author block.
- [11th-place write-up (Overfit?)](https://www.kaggle.com/competitions/cassava-leaf-disease-classification/writeups/overfit-diversity-is-all-we-need) — `source-cassava-11th`, accessible, reviewed; authorship verified via internal references to teammates and the self-linked CAM notebook (woshifym).
- [14th-place write-up (Mean Predictors)](https://www.kaggle.com/competitions/cassava-leaf-disease-classification/writeups/mean-predictors-14th-place-solution-code) — `source-cassava-14th`, accessible, reviewed; authorship confirmed from the page's Authors section.
- [3rd-place code repository](https://github.com/TomYanabe/Cassava-Leaf-Disease-Classification) — `source-cassava-3rd-code`, accessible, reviewed; no license declared.
- [14th-place code repository](https://github.com/kozodoi/Kaggle_Leaf_Disease_Classification) — `source-cassava-14th-code`, accessible, reviewed; MIT license.
- [2019 Cassava Disease Classification overview](https://www.kaggle.com/competitions/cassava-disease) — `source-cassava-2019-competition`, accessible, reviewed.

**Gaps:** no reproduction was attempted (reproduction records: none); the 11th- and 14th-place teams are evidenced but not promoted to solution records in this guide; the exact duplicate overlap between 2019 and 2020 data is unquantified; the "CassavaNet" hint is unverified [claim:gaps-01].

**Corrections:** none recorded yet. The only in-source correction found during research was the 3rd-place author's own 2021-03-02 update (vit_base_patch16_384 final layer is simple linear, not multi-drop), which the solution record incorporates.

**Review status:** this guide was published after exact-head independent review; `reviewed_by` and `reviewed_at` are recorded in the frontmatter.