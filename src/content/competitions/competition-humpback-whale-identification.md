---
# Competition guide — see templates/competition.md and docs/content-model.md.
# DRAFT: authored by the author-humpback subagent on 2026-12-06 from live
# source inspection. Status stays draft until the lead's mechanical post-APPROVE
# flip (status/editorial_status -> published, reviewer fields filled, solutions
# -> published) per docs/editorial-workflow.md and the repo precedent of commit
# eba7c2c: validateLevel2Readiness runs whenever status != draft and requires a
# named independent reviewer, so "in-review" with null reviewers would fail the
# content gates.
schema_version: 1
id: competition-humpback-whale-identification
slug: humpback-whale-identification
status: published
title: "Humpback Whale Identification: per-ID classification vs ArcFace embedding retrieval"
summary: >-
  An evidence map of the two contrasting paradigms that filled the top of the
  final leaderboard for open-set whale identification from tail-fluke images:
  the first place (Earhian|Venn|Tom|A.L.@KAIL) reframed the task as per-whale
  binary classification on SENet154 with flip-as-distinct-IDs, pseudo-labels,
  and class-balance post-processing (private 0.97309), while third place
  (pudae) used ArcFace metric learning on DenseNet121 with identity-center
  embeddings, cosine-similarity retrieval, and a new_whale threshold tuned to
  a 0.276 prior (private 0.97113). The two private scores embed different
  open-set decision rules and are not directly comparable.
learning_card:
  outcome: "Explain how the first- and third-place teams solved open-set whale identification differently — per-ID binary classification versus ArcFace embedding retrieval — and why their private MAP@5 scores are not directly comparable."
  prerequisites:
    - "Understand image retrieval with embeddings and cosine similarity, per-class binary classification, and open-set recognition with a rejection class."
  actual_data_access:
    instructions: "For actual-data work, obtain authorized train.zip/test.zip and CSV labels from the official data page. Sign-in and competition-rule acceptance are required; the data page gates the files behind rule acceptance. Competition data is not bundled. No executed project is published here."
    url: https://www.kaggle.com/competitions/humpback-whale-identification/data
reviewed_by: review-humpback subagent qwen4-35b-a3b (policy-named Claude Sonnet unavailable)
reviewed_at: '2026-12-06'
meta_kaggle_id: "6818"
kaggle_bible_completeness_level: 2
kaggle_bible_completeness_label: evidence-map
editorial_status: published
kaggle_slug: humpback-whale-identification
competition_url: "https://www.kaggle.com/competitions/humpback-whale-identification"
end_date: "2019-02-28"
coverage: reviewed
modalities:
  - image
tasks:
  - retrieval
dataset_characteristics:
  - grouped-entities
  - high-cardinality
  - small-labeled-set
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
    source_id: source-humpback-official-overview
learning_goals:
  - "Treat the open-set decision rule (new_whale threshold or prior, prediction post-processing) as part of the model, and tune it on a validation set that mimics the test-set prior."
  - "Compare per-ID binary classification against embedding retrieval with identity centers on the same identity-grouped split before committing to an architecture."
  - "Check whether horizontal-flip asymmetry is a usable signal for identification tasks before investing in larger backbones."
  - "Separate model quality from decision-procedure differences when comparing leaderboard scores across paradigms."
  - "Recognize external annotation dependencies (bounding boxes, landmarks, masks) as first-class reproducibility inputs in community-annotation competitions."
solution_ids:
  - solution-humpback-1st
  - solution-humpback-3rd
practice_ids: []
source_ids:
  - source-humpback-official-overview
  - source-humpback-official-data
  - source-humpback-official-rules
  - source-humpback-official-leaderboard
  - source-humpback-1st-writeup
  - source-humpback-1st-code
  - source-humpback-3rd-writeup
  - source-humpback-3rd-code
claims:
  - id: task-01
    statement: >-
      The competition asked participants to identify individual humpback whales
      from tail-fluke images: each test image could receive up to 5 predicted
      whale Ids, and images of whales not present in the training data were to
      be labeled new_whale.
    kind: source-reported
    evidence:
      - source_id: source-humpback-official-overview
        locator: "Description; Submission File"
        support_summary: "The overview asks participants to identify individual whales from the Happywhale image database and defines the submission format (up to 5 labels per image, new_whale for unknown whales)."
      - source_id: source-humpback-official-data
        locator: "Dataset Description"
        support_summary: "The data page describes thousands of fluke images with researcher-assigned Ids."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Closed competition ended 2019-02-28; format as documented at inspection."
    limitations: ""
  - id: metric-01
    statement: >-
      Submissions were evaluated on MAP@5 (maximize): per-image average
      precision over up to 5 predicted labels, averaged over test images; once
      a correct label was scored for an observation, further predictions of
      that label were skipped.
    kind: source-reported
    evidence:
      - source_id: source-humpback-official-overview
        locator: "Evaluation"
        support_summary: "The Evaluation section gives the MAP@5 formula with the per-observation dedup rule and worked examples ([A,B,C,D,E], [A,A,A,A,A], [A,B,A,C,A])."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Metric tag on the same page renders as generic 'MAP@{K}'; the Evaluation prose names MAP@5."
    limitations: ""
  - id: data-01
    statement: >-
      The official training set maps training images to researcher-assigned
      whale Ids; the data page states there are only a few examples for each
      of 3,000+ whale Ids. The download contained train.zip, train.csv,
      test.zip, and sample_submission.csv; the Data Explorer reported 5.95 GB
      across 33.3k files, gated behind acceptance of the competition rules.
    kind: source-reported
    evidence:
      - source_id: source-humpback-official-data
        locator: "Dataset Description; File descriptions; Data Explorer"
        support_summary: "The data page states the few-examples-per-Id fact, lists the four files, and reports 5.95 GB / 33.3k files behind the rules-acceptance gate."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "As rendered at inspection on 2026-12-06; no dataset was downloaded."
    limitations: "The Metadata License section rendered without a visible value."
  - id: timeline-01
    statement: >-
      The competition ran from 2018-11-30 to 2019-02-28 11:59 PM UTC, with the
      entry/merger and external-data disclosure deadline on 2019-02-21; total
      prizes were $25,000 ($10,000 first, $7,500 second, $2,500 each for third
      through fifth). It was a Kaggle-hosted Featured Prediction Competition
      sponsored by HappyWhale, with 11,747 entrants, 2,451 participants, 2,120
      teams, and 37,466 submissions reported at inspection.
    kind: source-reported
    evidence:
      - source_id: source-humpback-official-overview
        locator: "Timeline; Prizes; Citation; host and participation widgets"
        support_summary: "The overview lists the timeline, prize breakdown, citation (Addison Howard, inversion, Ken Southerland, and Ted Cheeseman, 2018), Kaggle host attribution, and participation counts."
      - source_id: source-humpback-official-rules
        locator: "Competition Timeline; Prizes; sponsor section"
        support_summary: "The rules page confirms the same timeline, prizes, and HappyWhale sponsorship."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Participation counts are widgets captured at inspection; the competition is closed."
    limitations: ""
  - id: rules-01
    statement: >-
      Competition rules set a maximum team size of 5, 5 submissions per day,
      and up to 2 final submissions for judging; winners were determined by
      private-leaderboard ranking. Publicly available external data was
      permitted if the source was posted in the official forum before the
      entry deadline; re-annotation of training images was allowed, while
      hand-labeling predictions or test data was prohibited. Winners were
      required to release their winning kernel under an OSI-approved open-source
      license.
    kind: source-reported
    evidence:
      - source_id: source-humpback-official-rules
        locator: "Team Limits; Submission Limits; Competition-Specific Terms; EXTERNAL DATA; General Rules"
        support_summary: "The rules page documents all of the listed limits, the external-data disclosure requirement, the private-leaderboard winner determination, and the open-source winner license obligation."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Rules text as rendered at inspection."
    limitations: ""
  - id: final-01
    statement: >-
      The final private leaderboard records rank 1 for
      Earhian|Venn|Tom|A.L.@KAIL at 0.97309 MAP@5 (353 entries), rank 2 for
      WhaleTao at 0.97208 (200 entries), and rank 3 for pudae at 0.97113 (158
      entries).
    kind: source-reported
    evidence:
      - source_id: source-humpback-official-leaderboard
        locator: "Final leaderboard rows 1, 2, 3"
        support_summary: "The leaderboard lists the three rows with team names, scores, and entry counts; each of the three has a write-up link."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Final closed-competition standings; the rendering omitted the rank-4 row (recorded under gaps)."
    limitations: "The second-place team's solution was not reviewed for this evidence map."
  - id: approach-1st-01
    statement: >-
      The first-place team reframed the open-set task as per-whale 2-class
      (binary) classification: after an initial softmax-plus-fixed-threshold
      approach failed to beat 0.9, they trained a SENet154 on 512x256 4-channel
      inputs (RGB plus masks from a segmentation model trained on 450
      open-source labels), reached 0.96 on both public and private leaderboards
      with a single model, added tricks to reach 0.969, and achieved 0.973 with
      4-fold cross-validation and class-balance post-processing. The model
      output 10008 units (5004 Ids doubled by horizontal flip) with all-zero
      targets for new_whale images.
    kind: source-reported
    evidence:
      - source_id: source-humpback-1st-writeup
        locator: "Overview; Network input and training steps; comment thread"
        support_summary: "The write-up states the baseline failure, the per-class reformulation, the backbone choice, the 0.96/0.969/0.973 progression, and the output-shape comments; the pinned repository documents the three-step training schedule and 512x256 mask concatenation."
      - source_id: source-humpback-1st-code
        locator: "readme.md; train.py; test.py"
        support_summary: "The pinned code confirms the input geometry, the freeze schedule, and the test-time augmentation count."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Historical 2019 competition; trick deltas are author-reported."
    limitations: "Hardware and total GPU hours undocumented; write-up says 4-fold CV while the repository bundles five split files."
  - id: approach-3rd-01
    statement: >-
      The third-place team used ArcFace metric learning on a DenseNet121
      backbone (margin m=0.5, the paper default; the pinned ArcModule uses
      scale s=65), replacing the layers after the last convolution with
      flattening, BN, dropout, FC, and BN. At inference, multiple feature
      vectors per image from 5 bounding boxes and landmarks were averaged per
      identity into a center embedding, and predictions used cosine similarity
      with a new_whale threshold chosen so about 0.276 of predictions are new
      whales. The stage history ran 0.90/0.90 -> 0.942/0.939 (identity
      centering) -> 0.946/0.946 (weight decay) -> 0.963/0.961 (one-image
      identities) -> 0.962/0.959 (aligned images, no improvement) ->
      0.965/0.961 (non-aligned added) -> public 0.968~0.971 / private
      0.965~0.968 (flip doubling). The final submission combined three
      identifier models (SWA weights) at threshold 0.385 with duplicate-identity
      post-processing.
    kind: source-reported
    evidence:
      - source_id: source-humpback-3rd-writeup
        locator: "Model/whale identifier; Inference; The process to the final method"
        support_summary: "The write-up describes the ArcFace head, DenseNet121, the center-embedding cosine-similarity inference, the 0.276 threshold selection, and the stage LB history."
      - source_id: source-humpback-3rd-code
        locator: "tasks/identifier.py; configs/densenet121.1st.yml; inference.sh; README.md"
        support_summary: "The pinned code implements ArcModule with s=65 and m=0.5 defaults and the DenseNet121 identifier config; inference.sh combines three identifier configs with SWA checkpoints and --threshold=0.385."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Historical 2019 competition; stage scores are author-reported LB pairs, not isolated ablations."
    limitations: "README training-time table says 300 epochs while pinned configs set 500 (recorded, unresolved; outside the 2026-12-07 triage's structural set). The config loss field (cross_entropy) vs ArcFace head question is resolved (2026-12-07, contradiction triage #155): re-inspection of commit c975332a99bec9c2485fea17c831f52f9a77736f via raw.githubusercontent.com shows Identifier consumes the config's loss name through losses/loss_factory.py get_loss (torch.nn.CrossEntropyLoss) and applies it to the ArcFace head's additive-margin scaled-cosine outputs (tasks/identifier.py ArcNet.forward and Identifier.loss; train.py train_single_epoch lines 107-108), so the config field and the head compose rather than conflict."
  - id: flip-01
    statement: >-
      Both top teams exploited horizontal-flip asymmetry: the first place
      treated flipped id-whales as different whales (credited +0.006; the
      author states most fluke patterns are not horizontally symmetrical),
      while the third place doubled identities by flip and zeroed the flipped
      identity's logit to prevent gradient flow.
    kind: source-reported
    evidence:
      - source_id: source-humpback-1st-writeup
        locator: "Flip images (+0.006); comment thread"
        support_summary: "The write-up credits the flip trick with +0.006 and the author attributes it to marking asymmetry."
      - source_id: source-humpback-3rd-writeup
        locator: "Dataset; The process to the final method"
        support_summary: "The write-up states identities were doubled by horizontal flip with the flipped logit zeroed to prevent gradient flow."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Both gains measured within the teams' own pipelines in this competition."
    limitations: "Neither delta is an isolated ablation against other augmentations."
  - id: annotations-01
    statement: >-
      Both reviewed solutions depended on annotations beyond the official
      competition data: the third place credits community-provided
      bounding-box and landmark annotations from Paul Johnson
      (discussion/78699) and Radek Osmulski (discussion/76281), stating that
      without those contributions such a high score would not have been
      achieved; the first place used a mask channel from a team-trained
      segmentation model (450 open-source labeled images) and bundles an
      input/bboxs.csv whose provenance the repository does not document.
    kind: source-reported
    evidence:
      - source_id: source-humpback-3rd-writeup
        locator: "Model/bounding box & landmark"
        support_summary: "The write-up names the two community annotators, credits their contribution, and explains the align/no-align decision after poor annotations."
      - source_id: source-humpback-1st-writeup
        locator: "Network input and training steps; comment thread"
        support_summary: "The write-up states the masks came from a segmentation model trained on 450 open-source labels; the pinned repository contains input/bboxs.csv without documented provenance."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Community annotation threads were not independently fetched for this guide; attribution is taken from the write-ups."
    limitations: "External reproducibility dependency: reproductions must re-derive equivalent annotations."
  - id: decision-01
    statement: >-
      The two teams handled the open-set new_whale decision differently: pudae
      tuned a cosine-similarity threshold so the new-whale proportion is about
      0.276 (validation set of 400 identities plus 110 new whales = 400 *
      0.276), while Earhian|Venn|Tom|A.L.@KAIL used all-zero binary targets
      for new_whale images plus a class-balance top-1/top-2 swap
      post-processing. The new_whale thresholds and priors are team-specific
      tuning parameters, not comparable constants.
    kind: source-reported
    evidence:
      - source_id: source-humpback-3rd-writeup
        locator: "Dataset; Inference/selecting threshold"
        support_summary: "The write-up defines the validation composition and the 0.276 proportion target for the threshold."
      - source_id: source-humpback-1st-writeup
        locator: "Pseudo labels; Class balance; comment thread"
        support_summary: "The write-up describes the all-zero new_whale target and the class-balance swap rule; comments confirm the (10008,) all-zero target."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Both descriptions are author-reported for their own pipelines."
    limitations: "Neither write-up reports a sensitivity sweep around its threshold."
  - id: comparability-01
    statement: >-
      The two private scores (0.97309 for per-ID binary classification versus
      0.97113 for nearest-neighbour embedding retrieval) are not directly
      comparable as model quality: each embeds a different decision procedure
      (class-balance swap post-processing versus a tuned new_whale similarity
      threshold), and the write-ups' own stage histories show the scores move
      with decision-rule changes, not only model changes. The 0.002 gap should
      not be read as a quality difference between classification and
      retrieval.
    kind: editorial-inference
    evidence:
      - source_id: source-humpback-1st-writeup
        locator: "Overview; Class balance"
        support_summary: "The first-place score comes with post-processing rules that change predicted label order under stated conditions."
      - source_id: source-humpback-3rd-writeup
        locator: "Inference/selecting threshold; The process to the final method"
        support_summary: "The third-place score comes with a threshold tuned to a 0.276 prior, and stage changes in the decision rule move the reported scores."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Editorial synthesis of source-reported facts; the official ranks and scores themselves are verified leaderboard facts."
    limitations: "Attributing the gap to decision-procedure differences is inference beyond the sources; the sources do not decompose either score."
  - id: compute-01
    statement: >-
      In the 2019 single-GPU compute context: pudae documents Ubuntu 16.04,
      an Intel i7-8700, and 2x NVIDIA 1080 Ti, with about 60 hours per
      DenseNet121 model at 320px on one 1080 Ti; the Earhian team documents
      python 3.6 with torch 0.4.1 and torchvision 0.2.1 but no hardware.
    kind: source-reported
    evidence:
      - source_id: source-humpback-3rd-code
        locator: "README.md (Hardware; training-time table)"
        support_summary: "The README lists the hardware and the per-model training time."
      - source_id: source-humpback-1st-code
        locator: "readme.md (Dependencies)"
        support_summary: "The readme lists dependency versions; no hardware is documented."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "As documented in the pinned repositories at inspection."
    limitations: "Neither team documents total GPU hours for the full multi-model pipeline."
  - id: gaps-01
    statement: >-
      Known gaps: the leaderboard rendering omitted the rank-4 row; 13 unique
      write-up links were observed at inspection while the pre-authoring audit
      recorded 14; the first place's fold count is under-determined (write-up
      says 4-fold CV, repository bundles five split files); the provenance of
      the first place's bboxs.csv and mask labels is undocumented; the third
      place's README training table (300 epochs) disagrees with the pinned
      configs (500 epochs); and the community annotation threads were not
      independently fetched.
    kind: editorial-inference
    evidence:
      - source_id: source-humpback-official-leaderboard
        locator: "Full leaderboard rendering"
        support_summary: "The rendering jumps from rank 3 to rank 5 and shows 13 unique write-up links."
      - source_id: source-humpback-1st-code
        locator: "repository file tree; readme.md"
        support_summary: "The tree contains five train/valid split CSV pairs and an input/bboxs.csv without provenance documentation."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Gaps recorded as of the 2026-12-06 inspection; none were resolved during authoring."
    limitations: ""
  - id: lesson-01
    statement: >-
      Bounded lesson: in open-set fine-grained retrieval with few images per
      identity, the decision rule is part of the scored system. Both top teams
      reached ~0.97 private MAP@5 through different paradigms (per-ID binary
      classification versus embedding retrieval), but each score embeds
      team-specific new_whale handling (threshold/prior tuning, post-processing
      rules), so transferring either result requires reproducing the decision
      procedure, not just the model.
    kind: editorial-inference
    evidence:
      - source_id: source-humpback-1st-writeup
        locator: "Overview; Class balance"
        support_summary: "The first-place pipeline includes decision-level post-processing credited with +0.001~0.002."
      - source_id: source-humpback-3rd-writeup
        locator: "Inference/selecting threshold"
        support_summary: "The third-place pipeline includes a threshold tuned to a 0.276 prior as a scored decision."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Editorial synthesis bounded to these two solutions and this competition; not a general claim about all retrieval tasks."
    limitations: ""
---

## At a glance

Humpback Whale Identification (Nov 2018 – Feb 2019, closed, Featured,
$25,000) asked participants to identify individual whales from tail-fluke
images from Happywhale's database [claim:task-01]. Training images map to
researcher-assigned Ids with only a few examples per Id across 3,000+ Ids
[claim:data-01]; each test image could receive up to 5 labels, with
`new_whale` for animals absent from training [claim:task-01]. Submissions were
scored on MAP@5 (maximize), with a dedup rule that skips repeated correct
labels [claim:metric-01], and winners were decided by private leaderboard
ranking [claim:rules-01].

This guide is an evidence map of the two contrasting paradigms at the top of
the final leaderboard [claim:final-01]: the first place
(Earhian|Venn|Tom|A.L.@KAIL) treated the task as per-whale binary
classification on SENet154 [claim:approach-1st-01], while third place (pudae)
treated it as metric learning with ArcFace and identity-center embedding
retrieval [claim:approach-3rd-01]. Both exploited horizontal-flip asymmetry
[claim:flip-01] and both leaned on annotations beyond the official data
[claim:annotations-01]. Their private scores (0.97309 vs 0.97113) are close
but not comparable, because each embeds a different open-set decision rule
[claim:comparability-01].

Coverage: reviewed (two independent primary solution sources, each with a
write-up and pinned code repository).

**Suggested first experiment — editorial inference:** reproduce the
identity-center + cosine-similarity retrieval baseline with a small backbone
on an identity-grouped split of the data, tune the new_whale threshold on a
validation set that mimics the test-set prior, and stop when validation MAP@5
plateaus — explicitly without claiming the 0.97-level scores, which depend on
the full annotation and trick stack described below.

## Problem, data, and evaluation

The official framing: identify individual humpback whales from fluke images,
using tail shape and unique markings, similar to the earlier
whale-categorization-playground competition [claim:task-01]. The training
labels are researcher-assigned Ids; the data page states there are only a few
examples for each of 3,000+ Ids [claim:data-01]. The download contains
train.zip, train.csv (Image -> Id, with `new_whale` convention), test.zip, and
sample_submission.csv; the Data Explorer reported 5.95 GB across 33.3k files,
gated behind rule acceptance [claim:data-01].

Evaluation is MAP@5 [claim:metric-01]: per-image average precision at cutoffs
up to 5 predicted labels, averaged over images, with the dedup rule (once a
correct label is scored for an observation, further predictions of that label
are skipped). This dedup rule interacts with post-processing decisions — as
the first place's class-balance swap shows [claim:decision-01] — and is part
of why decision procedures matter to the score [claim:comparability-01].

Competition facts: ran 2018-11-30 to 2019-02-28 11:59 PM UTC, with entry/
merger and external-data disclosure deadlines on 2019-02-21 [claim:timeline-01].
Rules: max team size 5, 5 submissions/day, up to 2 final submissions, private
leaderboard decides winners, external public data allowed with forum
disclosure, hand-labeling test data prohibited, winners required to release
kernels under an OSI-approved license [claim:rules-01]. Participation at
inspection: 11,747 entrants, 2,451 participants, 2,120 teams, 37,466
submissions [claim:timeline-01].

## Validation strategy

Neither reviewed solution reports a shared validation protocol, and their
choices differ in ways that matter for comparability:

- **First place (solution-humpback-1st):** the write-up reports 4-fold
  cross-validation with class-balance post-processing for the final 0.973
  system, but the pinned repository bundles five train/valid split CSV pairs,
  so the final fold structure is not fully pinned [claim:approach-1st-01]. No
  CV score is reported separately from leaderboard numbers.
- **Third place (solution-humpback-3rd):** a held-out validation set of 400
  randomly sampled identities with 2 images each plus 110 new whales (= 400 ×
  0.276), with training on all images except new whales; a separate 5-fold CV
  trained the landmark detector (IOU 0.93) [claim:approach-3rd-01]. Stage
  results are public/private LB pairs, not CV scores.

The third place's validation composition is the clearest example of treating
the open-set prior as a validation design parameter [claim:decision-01].

## Top-solution comparison

Editorial comparison built from the two structured solution records; the
second-place team (WhaleTao, 0.97208) was not reviewed and is listed for
completeness only [claim:final-01].

| Team (rank) | Paradigm | Model / key techniques | Final private MAP@5 | Validation | Code status |
|---|---|---|---|---|---|
| Earhian\|Venn\|Tom\|A.L.@KAIL (1) | Per-ID binary classification | SENet154, 512×256 RGB+mask, flip-as-distinct-IDs (+0.006), pseudo-labels (+0.001), class-balance swap (+0.001~0.002), 4-fold CV [claim:approach-1st-01] | 0.97309 (353 entries) [claim:final-01] | 4-fold CV (write-up); 5 split files (repo) [claim:approach-1st-01] | Code available (pinned, no license) [claim:compute-01] |
| pudae (3) | ArcFace embedding retrieval | DenseNet121 + ArcFace head (m=0.5), community bbox/landmarks, identity centers + cosine similarity, new_whale threshold ~0.276, SWA, 3 models @ 0.385, dup-id post-processing [claim:approach-3rd-01] | 0.97113 (158 entries) [claim:final-01] | 400 identities + 110 new whales held out; 5-fold landmark detector [claim:approach-3rd-01] | Code available (pinned, BSD-2-Clause) [claim:compute-01] |

**Comparability caveat (editorial inference):** the two paradigms are not
directly score-comparable. The first place's 0.97309 embeds per-ID binary
classification with class-balance swap post-processing; the third place's
0.97113 embeds nearest-neighbour retrieval with a threshold tuned to a 0.276
new-whale prior [claim:comparability-01]. The write-ups' own stage histories
show scores moving when decision rules change (e.g., third place's aligned vs
non-aligned stages), so the 0.002 gap cannot be read as a quality difference
between classification and retrieval [claim:comparability-01].

Both teams' new_whale handling differs by design [claim:decision-01]: pudae
tunes a similarity threshold so ~27.6% of predictions are new whales; Earhian
uses all-zero binary targets for new_whale plus post-processing. These are
team-specific tuning parameters, not comparable constants.

## Decisive techniques and evidence

Techniques reported as decisive, separated into ablation-style deltas (where
the source gives them) and combined-system stages (where it does not):

- **Flip-as-distinct-IDs (both teams, +0.006 first place):** treating flipped
  images as different identities while keeping new whales the same; the first
  place's author attributes it to fluke markings not being horizontally
  symmetrical [claim:flip-01]. The third place doubles identities by flip and
  zeroes the flipped logit to prevent gradient flow [claim:approach-3rd-01].
- **Class-balance post-processing (first place, +0.001~0.002):** swap top-1/
  top-2 positions when the confidence gap is below 0.3, class2 is unused in
  all top-1 predictions, and class1 appears frequently in top-2 [claim:decision-01].
- **Pseudo-labels (first place, +0.001):** ~2000 test images with confidence
  above 0.96 added to training; the leakage boundary with the scored test set
  is undocumented [claim:approach-1st-01].
- **Identity-center embeddings (third place, stage delta 0.90→0.942):**
  averaging feature vectors from 5 bounding boxes and landmarks per identity
  replaced single-most-similar-image matching [claim:approach-3rd-01].
- **new_whale threshold tuning (third place):** threshold selected so the
  new-whale proportion matches the 0.276 prior; final submission uses three
  SWA-weighted identifier models at threshold 0.385 [claim:decision-01].
- **Mask/bbox annotation inputs (both teams):** first place 4-channel RGB+mask
  from a team-trained segmentation model (450 labels); third place community
  bbox/landmark annotations with an external-dependency credit [claim:annotations-01].

The first place's per-trick deltas (+0.006, +0.001, +0.001~0.002) are
ablation-style numbers from the write-up; the third place's stage history
(0.90 → 0.971 public / 0.965–0.968 private) is a sequence of combined-system
stages, not isolated ablations [claim:approach-3rd-01].

## Unsuccessful approaches

Documented failures from the two reviewed sources:

- **First place:** initial softmax-plus-fixed-threshold formulation scored
  below 0.9 and was replaced by per-class binary classification; ensembling
  SENet154 with SE-ResNeXt101 and DPN131 produced no boost [claim:approach-1st-01].
- **Third place:** training on landmark-aligned images only converged faster
  but did not improve scores (public 0.962 / private 0.959); the team added
  non-aligned images because some annotations are poor [claim:approach-3rd-01].

No other failure modes are documented in the reviewed sources; the
second-place team's approach was not reviewed.

## Compute and reproducibility

2019 single-GPU compute context [claim:compute-01]:

- **Third place:** Ubuntu 16.04, Intel i7-8700, 2× NVIDIA 1080 Ti; ~60 hours
  per DenseNet121 model at 320px on one 1080 Ti (README table says 300 epochs;
  pinned configs say 500 — discrepancy recorded, unresolved). Total GPU hours
  for the full pipeline (landmark detectors + identifier models) undocumented.
- **First place:** python 3.6, torch 0.4.1, torchvision 0.2.1 documented; no
  hardware documented.

Code availability: both repositories are pinned in the solution records
(first place commit 2bcb126, no license file — reuse rights unclear; third
place commit c975332, BSD-2-Clause). The third place's README documents
inference-only reproduction with pretrained weights via a Dropbox link; the
first place distributes part of its ensemble artifact only via a Google Drive
link. Neither solution was executed for this guide; both toolchains imply
substantial environment drift. External reproducibility dependency: the
community bounding-box/landmark annotations and the first place's mask/bbox
inputs must be re-derived for a reproduction [claim:annotations-01].

## Bounded lesson

In open-set fine-grained retrieval with few images per identity, the decision
rule is part of the scored system. Both top teams reached ~0.97 private MAP@5
through different paradigms, but each score embeds team-specific new_whale
handling (threshold/prior tuning, post-processing rules), so transferring
either result requires reproducing the decision procedure, not just the model
[claim:lesson-01]. This lesson is bounded to these two solutions and this
competition; it is not a general claim about all retrieval tasks.

## Suggested first experiment

Editorial inference, offered as a starting point rather than a reproduction
claim: with authorized access to the official data [claim:data-01], build an
identity-grouped split; train a small convolutional backbone with an
embedding head; average embeddings per identity into centers; match test
images by cosine similarity; and tune the new_whale threshold on a validation
set whose new-whale proportion mimics your estimate of the test prior (the
third place used 0.276 [claim:decision-01]). Stop when validation MAP@5
plateaus. This experiment isolates the decision-rule question this guide
flags; it does not claim the 0.97-level scores, which depend on the full
annotation and trick stack [claim:comparability-01].

## Transferable lessons and limits

Transferable (bounded to the reviewed evidence):

1. Treat the open-set decision rule as a model component: tune the new_whale
   threshold/prior on a validation set that mimics the test prior, and report
   the prior you used [claim:decision-01].
2. Check flip asymmetry before scaling backbones: both top teams exploited it
   [claim:flip-01].
3. Identity-center embeddings converted per-crop features into a robust
   retrieval unit for the third place [claim:approach-3rd-01].
4. External annotations (community bbox/landmarks, trained mask models) are
   first-class inputs; document their provenance and dependency [claim:annotations-01].

Limits: the evidence map covers two of the reviewed top teams; the second
place was not reviewed. Trick deltas are author-reported and condition-bound
(historical data, 2019 toolchains, team-specific thresholds). No reproduction
was executed. The two private scores are not directly comparable
[claim:comparability-01].

## Sources, gaps, and corrections

Sources (all accessed 2026-12-06): official overview, data page, rules, and
final leaderboard (source-humpback-official-overview / -data / -rules /
-leaderboard); first-place write-up and pinned code repository
(source-humpback-1st-writeup / -code); third-place write-up and pinned code
repository (source-humpback-3rd-writeup / -code). Kaggle pages were rendered
through the r.jina.ai proxy; GitHub through the API and raw file fetches.

### Source coverage note

Two independent primary solution sources were reviewed, each with an
author-writeup and a pinned code repository: the first-place team (four named
authors: Yiheng Wang, Peiyuan Liao, Tom57, earhian) and the third-place team
(single author: pudae). No author overlap. The second-place team (WhaleTao)
was not reviewed; its leaderboard row is recorded for completeness
[claim:final-01]. The official metric tag renders as generic "MAP@{K}" while
the Evaluation prose names MAP@5; the prose is treated as the metric definition
[claim:metric-01].

### Gaps

Recorded, unresolved during authoring [claim:gaps-01]:

- The leaderboard rendering omitted the rank-4 row (jumps 3 → 5).
- 13 unique write-up links were observed at inspection; the pre-authoring
  audit recorded 14. Not re-established.
- First-place fold count: write-up says 4-fold CV; repository bundles five
  split files.
- First-place bboxs.csv and mask-label provenance undocumented.
- Third-place README training table (300 epochs) disagrees with pinned configs
  (500 epochs).
- Community annotation threads (discussion/78699, discussion/76281) were not
  independently fetched; attribution taken from the third-place write-up.
- Neither team documents total GPU hours for the full pipeline.

### Unresolved questions

- What is the rank-4 team's approach, and does it add a third paradigm?
- How sensitive are the top scores to the new_whale threshold around the
  reported values (no sensitivity sweeps in the reviewed sources)?
- What is the leakage boundary of the first place's pseudo-labeled test images
  with respect to the scored test set?
- Would the third place's identity-center retrieval match the first place's
  classification under a matched decision procedure? (Not answered by the
  sources; this is the comparability caveat operationalized.)
- What license terms applied to the official data beyond the rules page (the
  Metadata License section rendered empty)?