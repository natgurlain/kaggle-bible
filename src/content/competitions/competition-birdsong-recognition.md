---
schema_version: 1
id: competition-birdsong-recognition
meta_kaggle_id: '19596'
slug: birdsong-recognition
status: published
title: "Cornell Birdsong Recognition: weak labels, soundscape shift, and leaderboard-dependent validation"
summary: A full guide to how the 1st- and 3rd-place teams handled weakly labeled bird soundscapes under a micro-F1 metric — noise-only augmentation with a DenseNet121 sound-event ensemble selected by vote-threshold rules in one case, external audio, modified mixup and confidence-based cropping in the other — both under validation that did not track the leaderboard.
short_summary: "Weakly labeled bird soundscapes under micro-F1: noise augmentation, DenseNet121 ensembles, and validation that diverged from LB."
learning_card:
  outcome: "Explain how two top teams handled weakly labeled, multi-species bird soundscapes under a micro-F1 metric, and why one team's leaderboard-selected ensemble beat its own cross-validation."
  prerequisites:
    - "Understand multilabel classification, spectrogram CNNs for audio, and cross-validation under distribution shift."
  actual_data_access:
    instructions: "For actual-data work, obtain authorized train.csv and test_audio from the official data page after signing in and accepting the rules; the competition data is licensed CC BY-NC-SA 4.0 and is not bundled. No executed project is published here."
    url: https://www.kaggle.com/competitions/birdsong-recognition/data
learning_goals:
  - "Identify which training-time signals (CV, loss terms, leaderboard) can be trusted when labels are weak and the test domain differs from training."
  - "Compare noise-only augmentation against external-audio augmentation for a soundscape classification task."
  - "Design an ensemble vote and threshold rule that targets private-split robustness rather than public rank."
reviewed_by: review-birdsong subagent qwen4-35b-a3b (policy-named Claude Sonnet unavailable)
reviewed_at: '2026-12-06'
kaggle_bible_completeness_level: 3
kaggle_bible_completeness_label: full-guide
editorial_status: published
kaggle_slug: birdsong-recognition
competition_url: https://www.kaggle.com/competitions/birdsong-recognition
end_date: '2020-09-15'
coverage: reviewed
modalities:
  - audio
tasks:
  - multilabel-classification
dataset_characteristics:
  - distribution-shift
  - imbalanced
  - external-data
  - grouped-entities
metrics:
  - id: f-score-beta-micro
    name: "F-Score Beta (Micro)"
    direction: maximize
    aggregation: "Machine-imported inventory metadata records FScoreBetaMicro, maximized; the official overview's Evaluation subsection did not render in the 2026-12-06 fetches, and the two reviewed solution READMEs describe row-wise micro-averaged F1 scoring; an author-observed 2026-12-07 re-fetch rendered the Evaluation subsection stating row-wise micro-averaged F1, but an independent same-day re-check did not render it — the subsection remains intermittent. The exact beta weighting is not documented in the reviewed sources."
    source_id: source-birdsong-meta-inventory
solution_ids:
  - solution-birdsong-1st
  - solution-birdsong-3rd
practice_ids:
  - practice-sparse-label-metric-alignment
source_ids:
  - source-birdsong-official-overview
  - source-birdsong-official-data
  - source-birdsong-official-rules
  - source-birdsong-official-leaderboard
  - source-birdsong-meta-inventory
  - source-birdsong-1st-writeup
  - source-birdsong-1st-code
  - source-birdsong-1st-notebook
  - source-birdsong-sed-baseline
  - source-birdsong-3rd-writeup
  - source-birdsong-3rd-code
  - source-birdsong-3rd-notebook
  - source-birdsong-3rd-backgrounds
  - source-birdsong-3rd-external-audio
claims:
  - id: task-01
    statement: Participants identified which bird species were vocalizing in long, noisy soundscape recordings; training files are short recordings of individual birds, while soundscape test recordings can contain several species calling at the same time alongside background anthropogenic and non-bird calls.
    kind: source-reported
    evidence:
      - source_id: source-birdsong-official-overview
        locator: Overview; Description
        support_summary: The official page frames the task as identifying bird vocalizations in soundscapes, notes the weak-label caveat and the domain mismatch between individual-bird training recordings and multi-species soundscapes.
      - source_id: source-birdsong-official-data
        locator: Files; train_audio; test_audio
        support_summary: The data page describes short individual-bird training recordings from xeno-canto contributors and roughly 150 ten-minute soundscapes from three North American sites.
      - source_id: source-birdsong-3rd-code
        locator: README.md, Context
        support_summary: The 3rd-place README states there are 264 species, that sites 1-2 require the set of species present every 5 seconds, and that site 3 is weakly labeled only.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Historical competition task as framed by the host and corroborated by the reviewed solution authors.
    limitations: The exact submission format was not re-inspected cell by cell; the multilabel framing follows the host's per-window species-presence descriptions.
  - id: metric-01
    statement: The official metric is F-Score Beta (Micro), maximized; the exact beta weighting is not documented in the reviewed sources, the official overview's Evaluation subsection did not render in the 2026-12-06 fetches — an author-observed 2026-12-07 re-fetch rendered it stating row-wise micro-averaged F1 scoring, but an independent same-day re-check did not render it, so the subsection remains intermittent — and the two reviewed solution READMEs describe the scoring as a row-wise micro-averaged F1 score.
    kind: source-reported
    evidence:
      - source_id: source-birdsong-meta-inventory
        locator: data/competition-inventory.csv row id=19596
        support_summary: The machine-imported inventory row records metric FScoreBetaMicro, name "F-Score Beta (Micro)", direction maximize.
      - source_id: source-birdsong-1st-code
        locator: README.md, Evaluation
        support_summary: The 1st-place README states "Scores were evaluated based on their row-wise micro averaged F1 score".
      - source_id: source-birdsong-3rd-code
        locator: README.md, Context
        support_summary: The 3rd-place README states "The metric used to assess performances is the F1-score".
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Official ranking metric on the private leaderboard.
    limitations: The relationship between the inventory's "F-Score Beta (Micro)" name and the authors' "F1" wording is not explained in the reviewed sources; the overview's Evaluation prose is missing from the rendered fetches (see Source limitations).
  - id: weaklabels-01
    statement: The competition recordings contain weak labels — which bird species are present in the labeled windows is known, but when they call is not labeled — and background anthropogenic and non-bird calls are present in the soundscapes.
    kind: source-reported
    evidence:
      - source_id: source-birdsong-official-overview
        locator: Overview; Description
        support_summary: The official page states the recordings "contain weak labels" because background anthropogenic sounds and other bird or non-bird calls may be present.
      - source_id: source-birdsong-3rd-code
        locator: README.md, Context
        support_summary: The 3rd-place README glosses weak labeling as "we know which birds there are in the recordings, but we don't know when".
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Host-stated data caveat; the "know which birds ... but not when" gloss is author-reported.
    limitations: Site 3 is labeled at file level only, so even presence timing is coarser there according to the official data page.
  - id: domainshift-01
    statement: Training and test data come from materially different contexts — training files are short recordings of individual birds contributed from xeno-canto users while test soundscapes are long, noisier, multi-species recordings; the official data page says the training data was "generated in meaningfully different contexts" and the 3rd-place README calls the test data "much more noisier".
    kind: source-reported
    evidence:
      - source_id: source-birdsong-official-overview
        locator: Overview; Description
        support_summary: The official page states the domain mismatch between short individual-bird training recordings and long soundscape recordings with multiple species.
      - source_id: source-birdsong-official-data
        locator: Files
        support_summary: The data page states the training data was "generated in meaningfully different contexts" than the test soundscapes.
      - source_id: source-birdsong-3rd-code
        locator: README.md, Context
        support_summary: The 3rd-place README states the test data is "much more noisier" than the training data.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Host-stated mismatch, corroborated by the 3rd-place team.
    limitations: No quantitative measure of the shift is given in the reviewed sources.
  - id: site-structure-01
    statement: The test set is roughly 150 mp3 soundscapes of about 10 minutes each from three remote North American sites; sites 1 and 2 are labeled in 5-second increments while site 3 is labeled at file level only, and test.csv carries site, row_id, seconds and audio_id columns.
    kind: source-reported
    evidence:
      - source_id: source-birdsong-official-data
        locator: Files; test.csv
        support_summary: The data page lists the soundscape count and durations, the three sites, the 5-second labeling for sites 1-2, the file-level labeling for site 3, and the test.csv columns.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Official data-page description; the files were not downloaded.
    limitations: The inspected pages do not state how site-3 file-level predictions are scored relative to the 5-second sites.
  - id: leaderboard-01
    statement: >-
      The final leaderboard shows rank 1 Ryan Wong at 0.681 across 103
      entries and rank 3 "Is this a Pigeon?" at 0.675 across 108 entries;
      the rank-2 row is absent from the 2026-12-06 rendered final standings;
      the private leaderboard uses approximately 73% of the test data. Two
      same-day 2026-12-07 observations of the render contradict each other
      (the author-observed re-fetch showed 47 rank rows including rank 2
      "Niw" 0.677 with 151 entries, ranks 5/26 absent and 18 write-up links;
      the independent reviewer re-check observed ranks 5/26 present, 13
      write-up links, and the rank-2 row absent in 2 fetches); the render is
      intermittent and unverified, neither observation is asserted as the
      render state, and the rank-2 value is not independently verified.
    kind: source-reported
    evidence:
      - source_id: source-birdsong-official-leaderboard
        locator: Final standings
        support_summary: >-
          The 2026-12-06 completed leaderboard render shows the rank-1 and
          rank-3 rows with entry counts and write-up links, the 73%
          private-split statement, and the missing rank-2 row. The two
          same-day 2026-12-07 observations differ (author-observed 47 rows /
          rank 2 "Niw" 0.677 present / ranks 5+26 absent / 18 write-up
          links; reviewer same-day ranks 5+26 present / 13 write-up links /
          rank 2 absent in 2 fetches). The render is intermittent; neither
          observation is asserted as the render state.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Final standings renders inspected on 2026-12-06 (the first fetch rendered only the page header) and observed twice on 2026-12-07 (author and independent reviewer).
    limitations: The cause of the 2026-12-06 rank-2 absence is not documented in the inspected sources; the two 2026-12-07 observations contradict (rank-2 presence, ranks 5/26 presence, write-up-link count), so the render is intermittent and the rank-2 value is author-observed only; scores are on the private split.
  - id: rules-01
    statement: The competition rules permitted a maximum of 2 entries per day with up to 2 final selections for judging, prohibited submissions using hand labeling or human prediction of the validation or test data, and determined potential winners solely by the private leaderboard ranking.
    kind: source-reported
    evidence:
      - source_id: source-birdsong-official-rules
        locator: Submission Limits; General Rules 5. Competition Entry; 9. Determining Winners
        support_summary: The rules page states a maximum of 2 entries per day and up to 2 final submissions for judging, prohibits submissions using hand labeling or human prediction of the validation or test data, and determines potential winners solely by the private leaderboard ranking.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Historical competition terms; rules page rendered through the inspection proxy on 2026-12-06.
    limitations: The rules page does not state the private split share; the approximately 73% figure is documented in leaderboard-01.
  - id: validation-gap-01
    statement: Both reviewed top teams reported that local validation did not track the leaderboard — the 1st-place author states "My CV didn't match the public LB at all, so I mainly relied on the LB for feedback", and the 3rd-place team states "We had no reliable validation strategy" and that the private leaderboard "was really a coinflip".
    kind: source-reported
    evidence:
      - source_id: source-birdsong-1st-writeup
        locator: CV vs LB
        support_summary: The 1st-place write-up contains the CV-LB mismatch statement verbatim and describes relying on leaderboard feedback.
      - source_id: source-birdsong-3rd-writeup
        locator: Modeling; Final words
        support_summary: The 3rd-place write-up contains the "no reliable validation strategy" statement and the "coinflip" remark verbatim.
      - source_id: source-birdsong-3rd-code
        locator: README.md, Modeling
        support_summary: The 3rd-place README repeats the "no reliable validation strategy" statement.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Author-reported experience; neither team documents why validation diverged from the leaderboard.
    limitations: Self-reported; no controlled comparison of validation strategies is available in the reviewed sources.
  - id: external-data-01
    statement: External-data usage differed between the reviewed teams — the 3rd-place team trained its two strongest models with additional xeno-canto audio and used an external background-noise dataset for augmentation, while the 1st-place team explicitly used no external data; the rules required external data to be free to all participants and posted to the forum before the entry deadline.
    kind: source-reported
    evidence:
      - source_id: source-birdsong-3rd-writeup
        locator: Modeling; Data Augmentation
        support_summary: The 3rd-place write-up attributes the key gain to additional audio recordings and describes the external background-noise dataset used for augmentation.
      - source_id: source-birdsong-3rd-code
        locator: README.md, Data
        support_summary: The 3rd-place README lists the xenoexternalwav extra samples and the background-noise dataset among the training inputs.
      - source_id: source-birdsong-1st-writeup
        locator: Data Augmentation
        support_summary: The 1st-place write-up states "No external data" and lists noise-only augmentation transforms.
      - source_id: source-birdsong-official-rules
        locator: External Data terms
        support_summary: The rules page requires external data to be freely available to all participants and posted to the forum before the entry deadline.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Historical rules context; a commenter ranking 39th states he also used the 3rd-place team's test noise dataset.
    limitations: The external dataset pages show no license metadata; the companion xenoexternalwav1 dataset was not separately inspected.
  - id: tta-01
    statement: The 1st-place team applied test-time augmentation by repeating the same audio sample 10 times in the batch with SpecAugmentation enabled — stochastic augmentation used as inference-time noise — a non-standard TTA form for which no isolated gain is reported.
    kind: source-reported
    evidence:
      - source_id: source-birdsong-1st-writeup
        locator: Thresholds
        support_summary: The 1st-place write-up describes repeating each audio sample 10 times in the batch with SpecAugmentation on at inference time.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Author-reported inference configuration for the selected ensemble.
    limitations: No ablation isolates the TTA contribution; the approach presumes SpecAugmentation reproduces meaningfully at inference.
  - id: public-private-gap-01
    statement: Public-to-private movement was large in this competition — the 3rd-place team's ResNeXt50 moved 0.606 public to 0.675 private, the 1st-place README reports an ensemble jump "from 7th on the Public Leaderboard to 1st on the Private Leaderboard", and the 1st-place individual models scored 0.585-0.605 public against the 0.681 private ensemble result.
    kind: source-reported
    evidence:
      - source_id: source-birdsong-3rd-writeup
        locator: Modeling
        support_summary: The 3rd-place write-up lists the resnext50 public 0.606 and private 0.675 scores.
      - source_id: source-birdsong-1st-code
        locator: README.md, Inference
        support_summary: The 1st-place README reports the 7th-to-1st public-to-private move for the selected ensemble.
      - source_id: source-birdsong-1st-writeup
        locator: Ensemble
        support_summary: The 1st-place write-up reports individual models at 0.585-0.605 public and the ensemble's private result.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Author-reported and leaderboard-reported scores; the private split is approximately 73% of test data.
    limitations: Large single-split deltas are not stable evidence of model quality; the rank-2 row was absent from the 2026-12-06 final render, and the two same-day 2026-12-07 observations contradict on whether it renders (intermittent, unverified).
  - id: lesson-01
    statement: Under weak labels and a soundscape domain shift where local validation does not track the leaderboard, the reviewed top teams treated public-leaderboard feedback as weak evidence — the 1st-place team selected a vote rule for private-split robustness rather than public rank, while the 3rd-place team reached a podium position without a reliable validation scheme, a result its own write-up calls a coinflip — so leaderboard-driven selection can win here but should be paired with explicit, statable selection criteria.
    kind: editorial-inference
    evidence:
      - source_id: source-birdsong-1st-writeup
        locator: Ensemble; CV vs LB
        support_summary: The 1st-place team chose the 4-vote rule over the public-higher 3-vote rule and relied on leaderboard feedback because CV did not match.
      - source_id: source-birdsong-3rd-writeup
        locator: Modeling; Final words
        support_summary: The 3rd-place team states it had no reliable validation strategy and that the private result was a coinflip.
    supports_claim_refs:
      - solution-birdsong-1st#ensemble-selection-01
      - solution-birdsong-3rd#validation-gap-01
    reproduction_ids: []
    conditions: Editorial synthesis of two reviewed top-team accounts; not a reproduction.
    limitations: Two solutions cannot establish a general procedure; the 3rd-place outcome is explicitly self-described as luck-dependent.
  - id: gaps-01
    statement: This full guide is bounded by source gaps — the official Evaluation subsection did not render in the 2026-12-06 fetches (an author-observed 2026-12-07 re-fetch rendered it, but an independent same-day re-check did not; intermittent), the rank-2 leaderboard row is absent from the 2026-12-06 final standings (two same-day 2026-12-07 observations contradict on its presence and on the row/link profile; intermittent and unverified), only 2 of the observed write-up links were reviewed, and the SED baseline kernel body was not read cell by cell — so the remaining write-ups and notebooks are leads, not evidence.
    kind: editorial-inference
    evidence:
      - source_id: source-birdsong-official-overview
        locator: Overview render on 2026-12-06; author-observed re-fetch on 2026-12-07; independent same-day re-check
        support_summary: Two rendered fetches of the overview on 2026-12-06 omitted the Evaluation subsection; the author-observed 2026-12-07 re-fetch rendered it (row-wise micro-averaged F1) but an independent same-day re-check did not — intermittent.
      - source_id: source-birdsong-official-leaderboard
        locator: Final standings render on 2026-12-06; two same-day observations on 2026-12-07
        support_summary: >-
          The 2026-12-06 final standings render jumps from rank 1 to rank 3
          and shows 13 write-up links, of which only ranks 1 and 3 were
          reviewed; the two 2026-12-07 observations contradict (author-observed
          47 rows, rank 2 present, ranks 5/26 absent, 18 links; reviewer
          ranks 5/26 present, 13 links, rank 2 absent in 2 fetches) —
          intermittent and unverified.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Coverage statement as of 2026-12-06; render-gap re-fetch and independent same-day re-check on 2026-12-07.
    limitations: Additional write-ups may change the comparative picture; they were not inspected.
---

# Cornell Birdsong Recognition: weak labels, soundscape shift, and leaderboard-dependent validation

## At a glance

Cornell Birdsong Recognition (Kaggle id 19596, June–September 2020; host Cornell Lab of Ornithology, sponsor Google Research) asked participants to identify which birds are vocalizing in long, noisy soundscape recordings [claim:task-01]. The instructive part is not the model menu — the two reviewed top teams used a DenseNet121-based sound-event detector and ResNeXt/ResNeSt spectrogram classifiers — but how they coped with weak labels and a domain mismatch: both reported that their local validation did not track the leaderboard [claim:validation-gap-01]. The 1st-place team used noise-only augmentation and selected a 13-model voting rule by private-split robustness rather than public rank [claim:lesson-01]; the 3rd-place team added external xeno-canto audio and an external background-noise dataset, and finished with a single model while calling the private result "a coinflip" [claim:external-data-01]. Public-to-private movement was large — the 3rd-place team's best model moved 0.606 to 0.675 [claim:public-private-gap-01] — and the final standings render was missing its rank-2 row at inspection; the two same-day 2026-12-07 observations contradict on whether it renders (author-observed "Niw" 0.677; reviewer absent in 2 fetches), so the render is intermittent and unverified [claim:leaderboard-01]. This is an advanced audio case: weak labels, soundscape domain shift, leaderboard-dependent selection, and disclosure-dependent reproducibility for the external-audio components.

**Coverage:** reviewed. Two solution records are registered — 1st place (Ryan Wong) and 3rd place ("Is this a Pigeon?", five authors) — each backed by its own write-up, code repository and pinned inference notebook, plus the SED baseline kernel the 1st-place solution builds on, four official competition pages, and the meta-Kaggle inventory row. Official pages, write-ups and notebooks were inspected through a rendering proxy on 2026-12-06. The 2026-12-06 leaderboard render shows 13 write-up links across ranks 1, 3, 4, 5, 6, 7, 9, 10, 18, 33, 36, 39 and 43; the two same-day 2026-12-07 observations differ on the link count (author-observed 18; reviewer 13), so the render is intermittent; only the two reviewed top teams have structured records, and the remaining write-ups are leads, not evidence [claim:gaps-01].

**Suggested first experiment — editorial inference:** reproduce the 1st-place team's vote-rule selection on your own soundscape classifier: train a small ensemble (for example 6–9 fold models), score every candidate vote threshold against the public leaderboard, then select the rule that maximizes the worst-case gap to your second-best rule rather than the public best, and stop when two consecutive submission rounds fail to improve the selected rule. This mirrors the reported 4-vote-over-3-vote choice [View evidence](#evidence-solution-birdsong-1st-ensemble-selection-01); it is a design sketch supported by [claim:lesson-01], not a reproduction, and it presumes a submission budget large enough to evaluate at least two vote rules.

## Evidence summary

Two independent top-team accounts were inspected live on 2026-12-06. The 1st-place pipeline is a 13-model sound-event-detection ensemble on a pretrained DenseNet121 feature extractor with noise-only augmentation, dual 0.3/0.3 output thresholds and a 4-of-13 vote rule selected against the leaderboard after its CV failed to match the public board; it scored 0.681 private. The 3rd-place pipeline blends four ResNeXt/ResNeSt spectrogram classifiers with background-noise augmentation, a union-target modified mixup and confidence-based cropping; its two strongest members were retrained with external xeno-canto audio, and its final standing 0.675 came from the single ResNeXt50 member despite the team stating it had "no reliable validation strategy". Known gaps (2026-12-06 inspection; two same-day 2026-12-07 observations contradict): the official Evaluation subsection did not render at authoring time (an author-observed 2026-12-07 re-fetch rendered it stating row-wise micro-averaged F1, but an independent same-day re-check did not — intermittent), the rank-2 leaderboard row is absent from the 2026-12-06 render (the two 2026-12-07 observations contradict on its presence — intermittent and unverified), only 2 of the observed write-ups were reviewed, and the 3rd-place team's external datasets carry no visible license metadata. The bounded lesson is stated in its own section below: where validation does not track the leaderboard, leaderboard-driven selection must be paired with explicit, statable criteria, because the reviewed evidence cannot separate a robust procedure from a lucky split.

## Problem, data, and evaluation

The task is soundscape classification: given long recordings from fixed sites, identify which bird species are calling, with sites 1 and 2 labeled in 5-second increments and site 3 labeled only at the file level [claim:site-structure-01]. The labels are weak — which species are present in a labeled window is known, but not when they call — and background anthropogenic and non-bird calls are present throughout [claim:weaklabels-01]. The official overview states the central difficulty directly: the training data are short recordings of individual birds contributed by xeno-canto users, while the test soundscapes are long, noisier recordings in which multiple species often call at the same time, and the data page says the training data was "generated in meaningfully different contexts" [claim:domainshift-01]. The 3rd-place README puts the species count at 264 and describes site 3 as weakly labeled only.

The metric is recorded as F-Score Beta (Micro), maximized, in the machine-imported inventory; the official overview's Evaluation subsection did not appear in either rendered fetch inspected on 2026-12-06 — an author-observed 2026-12-07 re-fetch rendered it stating row-wise micro-averaged F1, but an independent same-day re-check did not (intermittent) — so the exact beta weighting is not documented in the reviewed sources, and both reviewed READMEs describe the scoring as a row-wise micro-averaged F1 [claim:metric-01]. The rules shaped the reviewed solutions: external data had to be free to all participants and posted to the forum before the entry deadline, hand-labeling of validation or test data was not permitted, teams could make 2 submissions per day with at most 2 final selections, and winners were determined solely by private leaderboard ranking [claim:rules-01]; that ranking was computed on approximately 73% of the test data [claim:leaderboard-01].

## Approaches

The 1st-place solution starts from the community SED baseline kernel by hidehisaarai1213 and replaces its CNN feature extractor of more than 80 million parameters with a pretrained DenseNet121 extractor, a reduced 1024-unit attention block and a tanh activation change, motivated by the small per-class sample counts (roughly 100 or fewer labelled files per bird class) [View evidence](#evidence-solution-birdsong-1st-architecture-01). Training used noise-only augmentation (pink noise, Gaussian noise, Gaussian SNR, gain via the audiomentations library) with SpecAugmentation enabled, cosine-annealing with warmup, batch 28 and AdamW; 13 models were trained across 4-fold and 5-fold splits with and without mixup [View evidence](#evidence-solution-birdsong-1st-augmentation-01). At inference, predictions are accepted only when both framewise and clipwise outputs exceed 0.3, and the final submission is a 13-model voting ensemble with a 4-of-13 vote rule plus 10x batch-repeat TTA with SpecAugmentation on [View evidence](#evidence-solution-birdsong-1st-threshold-01) [claim:tta-01].

The 3rd-place solution trains ResNeXt50, ResNeXt101 and ResNeSt50 spectrogram classifiers on the community-resampled competition audio, with random 5-second crops, Gaussian noise up to SNR 0.5, background noise taken from the external dataset theoviel/bird-backgrounds, a modified mixup whose target is the union of the two samples' targets (applied in spectrogram space per a topic-author comment), and improved confidence-based cropping that selects crops by out-of-fold confidence [View evidence](#evidence-solution-birdsong-3rd-mixup-01) [View evidence](#evidence-solution-birdsong-3rd-cropping-01). Its two strongest models were retrained with additional external xeno-canto audio from the ludovick/xenoexternalwav datasets; the authors state "training with more data turned out to be the key" and report both ResNets overfit the public leaderboard without it [View evidence](#evidence-solution-birdsong-3rd-external-data-01). Post-processing thresholds at 0.5, aggregates neighbouring windows for sites 1-2 (max for site 3) and keeps the n most likely birds above the threshold [View evidence](#evidence-solution-birdsong-3rd-postproc-01).

## Validation strategy

Neither reviewed team had validation that tracked the leaderboard. The 1st-place author states "My CV didn't match the public LB at all, so I mainly relied on the LB for feedback", and monitored clipwise/framewise F1 and a loss term (F_loss_1) as training signals instead [View evidence](#evidence-solution-birdsong-1st-cv-lb-mismatch-01). The 3rd-place team used stratified 5 folds predicting on the first 5 seconds of validation audio, states "We had no reliable validation strategy", and describes the private leaderboard as "really a coinflip" [View evidence](#evidence-solution-birdsong-3rd-validation-gap-01). This is the competition's defining validation lesson: under weak labels plus soundscape domain shift, fold-level metrics on focal-bird training audio did not predict soundscape performance for either team [claim:validation-gap-01].

## Top-solution comparison

| Rank | Team | Score (private) | Data strategy | Validation | Decisive technique |
| --- | --- | --- | --- | --- | --- |
| 1 | Ryan Wong | 0.681 | No external data; noise-only augmentation | CV did not match public LB; leaderboard-driven selection | 13-model 4-of-13 vote ensemble at 0.3/0.3 thresholds |
| 3 | Is this a Pigeon? (5 authors) | 0.675 | External xeno-canto audio + background-noise dataset | Stratified 5-fold; "no reliable validation strategy" | Single 5-fold ResNeXt50 retrained with extra audio |

The rank-2 row is absent from the 2026-12-06 rendered final standings; the two same-day 2026-12-07 observations contradict on whether it renders (author-observed "Niw" 0.677; reviewer absent in 2 fetches), so the render is intermittent and unverified [claim:leaderboard-01]; the comparison is therefore between the reviewed 1st- and 3rd-place accounts only. The two approaches diverge on the competition's central axis: the 1st-place team refused external data and compensated with ensemble breadth and vote-rule selection, while the 3rd-place team bought performance with external audio and then won with a single model.

## Decisive techniques and evidence

Three techniques carry the comparative weight. First, ensemble vote-rule selection: the 1st-place team's 4-vote rule scored public 0.616 against the 3-vote rule's 0.617, but was chosen anyway because 3 votes were considered too low a consensus for 13 models; the 4-vote rule scored 0.002 better on private and moved the team from 7th public to 1st private [View evidence](#evidence-solution-birdsong-1st-ensemble-selection-01). Second, external audio as the key gain: the 3rd-place team's two extra-data ResNeXt models show the largest public-to-private gaps in the reviewed set (0.606 → 0.675 and 0.606 → 0.661), and the team's README states the extra-data ResNeXt50 alone beat the whole blend [View evidence](#evidence-solution-birdsong-3rd-model-scores-01) [claim:external-data-01]. Third, noise-only augmentation as a disciplined alternative: the 1st-place team reached 0.585-0.605 public with individual models using nothing but synthetic noise transforms, showing the augmentation floor without any external data [View evidence](#evidence-solution-birdsong-1st-augmentation-01).

The 1st-place TTA deserves a caveat: repeating each sample 10 times in the batch with SpecAugmentation enabled is stochastic augmentation used as inference-time noise, not a deterministic transform ensemble, and no isolated gain is reported [claim:tta-01] [View evidence](#evidence-solution-birdsong-1st-tta-01).

## Unsuccessful approaches

The 1st-place team documents one abandoned experiment: a loss variant that randomly removed primary-label predictions from the loss on 2 no-mixup models to push secondary-label predictions, dropped because the author was "running out of time and resources" [View evidence](#evidence-solution-birdsong-1st-failure-01). The 3rd-place team documents no unsuccessful attempts of its own; the only failure signal in the reviewed thread is a commenter ranking 39th, who reports that modified mixup "didn't work well at the beginning" for him and that he also used the 3rd-place team's test noise dataset — a cross-team observation, not evidence about the registered solution.

## Compute and reproducibility

Both reviewed solutions are code-available but unexecuted. The 1st-place repository (MIT) and write-up document no training hardware or total compute; the pinned inference notebook ran in 1m57s on a GPU P100 and displays private 0.681 [View evidence](#evidence-solution-birdsong-1st-inference-resource-01). The 3rd-place repository (MIT) states training was sized "to fit in a single 2080Ti" (batch 64 halved for the ResNeXt101, 40 epochs, 30 with external data), and its pinned inference notebook ran in 2m57s on a GPU P100 while displaying private 0.660 — a figure that differs from the team's 0.675 final standing and is recorded, not reconciled [View evidence](#evidence-solution-birdsong-3rd-hardware-01) [View evidence](#evidence-solution-birdsong-3rd-inference-resource-01). The 3rd-place solution's reproducibility is additionally disclosure-dependent: it relies on participant-published datasets (ludovick/xenoexternalwav0-1 and theoviel/bird-backgrounds) whose pages show no license metadata [claim:external-data-01]. The 1st-place solution's reproducibility does not depend on third-party data, but its final model dataset and noise-generator kernel were not inspected.

## Bounded lesson

Where weak labels and soundscape domain shift make local validation uninformative, the reviewed top teams fell back on leaderboard-driven selection — and both still reported explicit, statable criteria for what they selected (vote thresholds for 1st place; model choice and post-processing rules for 3rd place). The bounded lesson: leaderboard-driven selection can win in this regime, but pair it with criteria you can state and defend before seeing the private split, because the reviewed evidence cannot separate a robust selection procedure from a lucky private split — the 3rd-place team's own write-up calls its podium result a coinflip [claim:lesson-01].

## Suggested first experiment

Reproduce the 1st-place team's vote-rule selection on your own soundscape classifier: train a small ensemble (for example 6–9 fold models), score every candidate vote threshold against the public leaderboard, then select the rule that maximizes the worst-case gap to your second-best rule rather than the public best, and stop when two consecutive submission rounds fail to improve the selected rule. This mirrors the reported 4-vote-over-3-vote choice [View evidence](#evidence-solution-birdsong-1st-ensemble-selection-01); it is a design sketch supported by [claim:lesson-01], not a reproduction, and it presumes a submission budget large enough to evaluate at least two vote rules.

## Transferable lessons and limits

- External audio was rule-compliant and decisive for one reviewed team, but its reproducibility is disclosure-dependent and the dataset pages show no license metadata; noise-only augmentation reached a competitive floor without any external data.
- Large public-to-private swings (0.606 → 0.675 for the best 3rd-place model) mean single-split deltas on this competition are weak evidence; the private split is approximately 73% of test data.
- Leaderboard-driven selection worked here under a 2-submissions-per-day budget, but it presumes enough budget to evaluate alternatives and a private split that does not reverse the public ordering.
- The non-standard SpecAugment batch-repeat TTA is not validated elsewhere in the reviewed sources and should be treated as an unverified trick, not a technique to copy blindly.
- Fold-level validation on focal-bird audio did not predict soundscape performance for either reviewed team; any future work here should test validation designs that sample soundscape-like conditions.

## Source limitations

- The official overview's Evaluation subsection did not appear in either rendered fetch inspected on 2026-12-06 (re-confirmed as instructed); an author-observed 2026-12-07 re-fetch rendered it (row-wise micro-averaged F1), but an independent same-day re-check did not — the subsection is intermittent and the render gap is not independently closed; the metric name and direction were taken from the machine-imported inventory row and corroborated by the two solution READMEs, and the exact beta weighting remains unknown.
- The rank-2 row is absent from the 2026-12-06 rendered final standings; the cause of that absence is not documented in the inspected sources; the two same-day 2026-12-07 observations contradict on whether it renders (author-observed "Niw" 0.677, 151 entries; reviewer absent in 2 fetches, with a different row/link profile), so the render is intermittent and unverified.
- Only 2 of the 13 observed write-up links were reviewed; the other eleven teams' approaches are not represented.
- The SED baseline kernel body was not read cell by cell; only its rendered page metadata and table of contents were inspected.
- The companion external dataset xenoexternalwav1 was not separately fetched; only xenoexternalwav0 was inspected.
- Kaggle notebook pages were inspected as rendered metadata (runtime, hardware, scores, license); code cells were not read line by line, and no data, weights or notebooks were downloaded or executed.

## Unresolved questions

- What exact beta weighting does "F-Score Beta (Micro)" apply, beyond the author-observed Evaluation statement of row-wise micro-averaged F1? (The author-observed 2026-12-07 render of the Evaluation subsection does not state the beta value, and an independent same-day re-check did not render the subsection.)
- Why was the rank-2 row absent from the 2026-12-06 final standings render, and why do the two same-day 2026-12-07 observations contradict on whether it renders — disqualification, team removal, or intermittent rendering? (The author-observed render showed "Niw" 0.677; the reviewer's re-checks did not; the render is intermittent and unverified.)
- Did any of the other eleven write-up teams use external audio, and if so under what disclosure?
- Did the 1st-place team's SpecAugment batch-repeat TTA contribute to the private score in isolation?
- How were site-3 file-level predictions scored relative to the 5-second sites?

## Sources, gaps, and corrections

Sources registered for this record: the official overview, data, rules and leaderboard pages; the meta-Kaggle inventory row for id 19596; the 1st-place write-up, repository and inference notebook; the SED baseline kernel; the 3rd-place write-up, repository and inference notebook; and the two external datasets used by the 3rd-place team. All were inspected live on 2026-12-06 (rendering proxy for Kaggle pages, GitHub API and raw file fetches for repositories); access status and locator notes are recorded per source. One correction is recorded here: the authoring brief attributed pinned inference scriptVersionId 42527667 to the 1st-place team, but that script version belongs to the 3rd-place team's notebook (theoviel/inference-theo); the 1st-place inference notebook is taggatle/cornell-birdcall-identification-1st-place-solution, whose best version (scriptVersionId 42970567) displays private 0.681. This record was published after exact-head independent review (reviewer receipt in the frontmatter).