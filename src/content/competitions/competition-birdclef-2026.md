---
schema_version: 1
id: competition-birdclef-2026
meta_kaggle_id: '129329'
slug: birdclef-2026
status: published
title: "BirdCLEF+ 2026: Perch v2 distillation, capped noisy-student self-training, and shared-recipe assembly under a ROC AUC metric"
summary: "An evidence map of the 2026 Pantanal acoustic species identification competition: the 1st-place team distilled Perch v2 embeddings and ran capped multi-iterative noisy-student self-training into a rank-blended ten-member ensemble, while the 3rd-place team assembled a past competition's recipe and a public distilled baseline into a three-model weighted ensemble — both under a Birdclef ROC AUC metric scored on hidden test soundscapes delivered at submission time."
reviewed_by: review-birdclef-210 subagent qwen4-35b-a3b
reviewed_at: '2026-12-07'
learning_card:
  outcome: "Explain how the 2026 BirdCLEF+ podium combined Perch v2 distillation, capped pseudo-label self-training and shared public recipes under a Birdclef ROC AUC metric, and how that evidence map differs from the published 2020 Birdsong guide."
  prerequisites:
    - "Understand multilabel classification, spectrogram CNNs for audio, knowledge distillation and pseudo-labeling under a focal-to-soundscape domain shift."
  actual_data_access:
    instructions: "For actual-data work, obtain authorized access to train_audio, train_soundscapes, train_soundscapes_labels.csv and the hidden test soundscapes from the official data page after signing in and accepting the competition rules; the competition data is licensed CC BY-NC-SA 4.0 and is not bundled. No executed project is published here."
    url: https://www.kaggle.com/competitions/birdclef-2026/data
learning_goals:
  - "Compare distillation-based and fine-tuning-based acoustic classifiers under a Birdclef ROC AUC metric with extreme class imbalance."
  - "Design validation splits over labeled soundscapes when the hidden test set is delivered to the notebook at scoring time."
  - "Evaluate when pseudo-labeling helps: capped label sums, single-round versus iterative self-training, and the correlation effects on ensembles."
kaggle_bible_completeness_level: 2
kaggle_bible_completeness_label: evidence-map
editorial_status: published
kaggle_slug: birdclef-2026
competition_url: https://www.kaggle.com/competitions/birdclef-2026
end_date: '2026-06-03'
coverage: reviewed
modalities:
  - audio
tasks:
  - multilabel-classification
dataset_characteristics:
  - distribution-shift
  - imbalanced
  - grouped-entities
  - external-data
metrics:
  - id: birdclef-roc-auc
    name: "Birdclef ROC AUC"
    direction: maximize
    aggregation: "Custom evaluation metric implemented as kernel 52665836, defined under the Evaluation tab per the competition API. The official overview's Description and Evaluation sections did not render in any of the five 2026-12-07 proxy fetches (a stable render gap), so the official aggregation wording is not documented in the inspected renders; the 3rd-place write-up describes the scoring as macro ROC-AUC over the 234 species labels, and the machine-imported inventory row records Birdclef ROC AUC, maximized."
    source_id: source-birdclef-2026-official-api
solution_ids:
  - solution-birdclef-2026-1st
  - solution-birdclef-2026-3rd
practice_ids: []
source_ids:
  - source-birdclef-2026-official-api
  - source-birdclef-2026-official-leaderboard-api
  - source-birdclef-2026-official-overview
  - source-birdclef-2026-official-data
  - source-birdclef-2026-official-rules
  - source-birdclef-2026-official-leaderboard
  - source-birdclef-2026-meta-inventory
  - source-birdclef-2026-discovery-index
  - source-birdclef-2026-1st-writeup
  - source-birdclef-2026-1st-notebook
  - source-birdclef-2026-1st-models
  - source-birdclef-2026-1st-src-inference
  - source-birdclef-2026-3rd-writeup
  - source-birdclef-2026-3rd-notebook
  - source-birdclef-2026-2nd-writeup
claims:
  - id: task-01
    statement: "BirdCLEF+ 2026 asked participants to identify which species — birds, amphibians, mammals, reptiles and insects — are calling in recordings made in the Brazilian Pantanal; submissions predict, for each 5-second window of approximately 600 one-minute test soundscapes delivered to the notebook at scoring time, the presence probability of each of 234 species, identified by a row_id of [soundscape_filename]_[end_time]."
    kind: source-reported
    evidence:
      - source_id: source-birdclef-2026-official-data
        locator: "Task statement; Files; test_soundscapes; sample_submission.csv; taxonomy.csv"
        support_summary: "The data page frames the task as identifying calling species in Brazilian Pantanal recordings, describes roughly 600 one-minute hidden test soundscapes populated at scoring time, the row_id format, the 234 species columns and the 234-row taxonomy across five classes."
      - source_id: source-birdclef-2026-official-api
        locator: "briefDescription; categories"
        support_summary: "The competition API records the brief 'Acoustic Species Identification in the Pantanal, South America' and the multilabel-classification category."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Historical competition task as framed by the host; the hidden test set was not inspected because it is delivered only at scoring time."
    limitations: "The exact number of scored windows per soundscape follows from the data page's 5-second segmentation; per-file window counts were not recomputed."
  - id: metric-01
    statement: "The official metric is Birdclef ROC AUC, maximized, implemented as a custom evaluation kernel (id 52665836) defined under the Evaluation tab; the official overview's Description and Evaluation sections did not render in any of the five 2026-12-07 proxy fetches — a stable render gap — so the official aggregation wording is not documented in the inspected renders, the 3rd-place write-up describes the scoring as macro ROC-AUC, and the machine-imported inventory row records Birdclef ROC AUC, maximize."
    kind: source-reported
    evidence:
      - source_id: source-birdclef-2026-official-api
        locator: "evaluationAlgorithm; custom-metric category"
        support_summary: "The API returns evaluationAlgorithm {id 1593, name 'Birdclef ROC AUC', isMax true, kernelId 52665836} and a category noting the metric is defined under the Evaluation tab."
      - source_id: source-birdclef-2026-meta-inventory
        locator: "data/competition-inventory.csv row id=129329"
        support_summary: "The inventory row records metric name 'Birdclef ROC AUC', direction maximize, abbreviation 52665836."
      - source_id: source-birdclef-2026-3rd-writeup
        locator: "Training — opening paragraph"
        support_summary: "The 3rd-place author describes the scoring context as 'Macro ROC-AUC + extreme imbalance'."
      - source_id: source-birdclef-2026-official-overview
        locator: "Render gap — five 2026-12-07 fetches"
        support_summary: "All five overview fetches rendered only the Working Note sections; the Description and Evaluation subsections never appeared."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official ranking metric on the private leaderboard; the public split is 34% of test data per the competition API."
    limitations: "The macro framing is author-reported, not official evaluation text; the evaluation kernel body was not inspected; the exact per-species aggregation (macro vs weighted) is not confirmed by an official rendered source."
  - id: data-01
    statement: "The competition data comprises train_audio (short individual-animal recordings from xeno-canto.org and iNaturalist contributors, resampled to 32 kHz ogg), train_soundscapes (additional audio from roughly the same recording locations, partly labeled by expert annotators via train_soundscapes_labels.csv with filename/start/end columns and a semicolon-separated primary_label per 5-second segment), train.csv metadata (primary_label eBird/iNaturalist codes, secondary_labels, coordinates, quality rating, XC/iNat collection), taxonomy.csv whose 234 rows are the 234 submission class columns across Aves, Amphibia, Mammalia, Insecta and Reptilia — most insect species occur as sonotypes — and recording_location.txt naming the Pantanal, Brazil."
    kind: source-reported
    evidence:
      - source_id: source-birdclef-2026-official-data
        locator: "Files; train_audio; train_soundscapes; train.csv; taxonomy.csv; recording_location.txt"
        support_summary: "The data page lists each file group and its contents as summarized, including the labeled-soundscape CSV columns, the 234-row taxonomy and the insect-sonotype treatment."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official data-page description; no data files were downloaded for this record."
    limitations: "File counts, sizes and per-species sample distributions are not stated on the inspected page."
  - id: lss-coverage-01
    statement: "Some species with occurrences in the hidden test data might only have training samples in the labeled portion of train_soundscapes rather than in train_audio, not all train_soundscapes species occur in the test data, and train_soundscapes recording dates and times do not overlap with the hidden test recordings."
    kind: source-reported
    evidence:
      - source_id: source-birdclef-2026-official-data
        locator: "Files; train_soundscapes; Important note"
        support_summary: "The data page states the labeled-soundscape coverage caveat, the non-overlap of test species, and the date/time non-overlap with the hidden test."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Host-stated data caveat."
    limitations: "The caveat means validation on labeled soundscapes can be blind to soundscape-only species; the number of such species is not stated."
  - id: domainshift-01
    statement: "The defining domain gap runs from focal individual-animal recordings to noisy multi-species soundscapes: the 1st-place author describes injecting test-domain labeled soundscapes into training batches as the main adaptation mechanism and reports models longer than 5 seconds did not work well this year, while the 3rd-place author lists 'the focal-to-soundscape domain gap, soundscape-only species, and site bias' among the problems sampling must solve."
    kind: source-reported
    evidence:
      - source_id: source-birdclef-2026-1st-writeup
        locator: "Data — Focal data preparation; LSS Preparation"
        support_summary: "The write-up describes the LSS-injection adaptation mechanism, the 5-second slicing and the two explanations for longer inputs underperforming."
      - source_id: source-birdclef-2026-3rd-writeup
        locator: "Training — opening paragraph"
        support_summary: "The 3rd-place author states the macro ROC-AUC/imbalance/domain-gap/soundscape-only-species/site-bias framing."
      - source_id: source-birdclef-2026-official-data
        locator: "Files; train_audio; train_soundscapes"
        support_summary: "The data page contrasts short individual-animal train_audio with the soundscape recordings and their sites."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Author-reported adaptation framing corroborated by the data page's structure."
    limitations: "No quantitative measure of the shift is given in the reviewed sources."
  - id: split-01
    statement: "The public leaderboard uses 34% of the test data (leaderboardPercentage 34 in the competition API), implying a private split of roughly 66%; the rendered leaderboard page does not state the split."
    kind: source-reported
    evidence:
      - source_id: source-birdclef-2026-official-api
        locator: "leaderboardPercentage"
        support_summary: "The competition API records leaderboardPercentage 34."
      - source_id: source-birdclef-2026-official-leaderboard
        locator: "Rendered leaderboard page"
        support_summary: "The rendered page contains no private-split percentage statement."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official API field inspected on 2026-12-07."
    limitations: "The implied 66% private share is arithmetic from the API field, not a separately rendered statement."
  - id: rules-01
    statement: "The rules determine potential winners solely by the private leaderboard ranking, prohibit submissions using hand labeling or human prediction of the validation or test data, deem publicly shared competition code licensed under an OSI-approved license without commercial-use limits, and bar private code or data sharing outside teams; the competition API records 5 submissions per day with 2 scored submissions. The rendered rules page contained only the Kaggle Foundational Rules; no competition-specific rules sections appeared in the fetch."
    kind: source-reported
    evidence:
      - source_id: source-birdclef-2026-official-rules
        locator: "Foundational Rules 4.b; 5.d; 6.b; 7.a"
        support_summary: "The rendered rules state the hand-labeling prohibition, the private-sharing ban, the public-sharing OSI-license deeming and the winners-by-private-leaderboard rule."
      - source_id: source-birdclef-2026-official-api
        locator: "maxDailySubmissions; numScoredSubmissions"
        support_summary: "The competition API records maxDailySubmissions 5 and numScoredSubmissions 2."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Historical competition terms; the rules render is limited to the Foundational Rules."
    limitations: "Competition-specific rules text (external-data terms, working-note terms, submission limits on the page) did not render, so the page-level rules picture is partial."
  - id: workingnote-01
    statement: "The official overview's rendered Working Note section documents a CLEF working-note track: a $5,000 prize ($2,500 each) for the two best working-note submissions, with the working-note deadline June 17, 2026, acceptance notification June 24, 2026 and camera-ready deadline July 6, 2026, reviewed by two reviewers on originality, quality, contribution and presentation (maximum score 15)."
    kind: source-reported
    evidence:
      - source_id: source-birdclef-2026-official-overview
        locator: "Working Note Submission Timeline; Working Note Award Criteria"
        support_summary: "The rendered overview section states the prize split, the three deadlines and the review criteria with the 15-point maximum."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "This is the only official overview content that rendered on 2026-12-07."
    limitations: "Working-note outcomes and accepted papers are not documented in the inspected sources."
  - id: standings-01
    statement: "The final private leaderboard (4,094 teams) ranks 1 Nikita Babych 0.96574, 2 tennogh 0.96013, 3 kapenon 0.95992, 4 'BirdCLEF+ 2026 Team🤗🤗🤗' 0.95902 and 5 Jiacheng Ma 0.95824, all GOLD and in the money; the rendered leaderboard page shows ranks 2 through 49 and omits the rank-1 row, so the API row is the registered anchor — corroborated by the 1st-place author's inference notebook displaying private 0.96574 — and every rendered rank matches the API's private scores exactly. 41 teams carry write-up URLs per the API. Public-to-private movement was material: public rank 2 Yannan Chen (0.96703) fell to private rank 9 (0.95661), while public rank 1 Nikita Babych (0.96720) held rank 1 (0.96574)."
    kind: source-reported
    evidence:
      - source_id: source-birdclef-2026-official-leaderboard-api
        locator: "privateLeaderboard ranks 1-5; publicLeaderboard ranks 1-3; teams array (41 solutionWriteUpUrl entries)"
        support_summary: "The API returns the final private and public standings, team names/members and the write-up URLs quoted in this claim."
      - source_id: source-birdclef-2026-official-leaderboard
        locator: "Final standings render (ranks 2-49)"
        support_summary: "The rendered page shows ranks 2-49 with the same scores as the API for every visible rank and omits the rank-1 row."
      - source_id: source-birdclef-2026-1st-notebook
        locator: "Rendered notebook metadata (Private Score V3)"
        support_summary: "The 1st-place inference notebook displays private score 0.96574, corroborating the API's rank-1 row."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Final standings of a closed competition (locked per the API, final leaderboard verified); inspected 2026-12-07."
    limitations: "The rank-1 row is API-anchored because the page render omits it; a single render fetch was used, and the API/page agreement covers ranks 2-49."
  - id: lesson-01
    statement: "In this edition the reviewed podium accounts converge on distilling from a pretrained bioacoustics teacher (Perch v2) combined with soundscape pseudo-labeling, but they diverge on what carried the win: the 1st-place author credits disciplined multi-iterative noisy-student self-training with capped label sums, non-overlapping injectors and design diversity, plus validation-split-tuned post-processing; the 3rd-place author reports his own ideas could not beat publicly shared methods and assembled the podium system from a past competition's 2nd-place recipe and a public distilled-SED baseline. The bounded lesson: where a strong pretrained teacher exists and labels are scarce, the documented differentiation is recipe discipline and ensemble decorrelation rather than a novel architecture."
    kind: editorial-inference
    evidence:
      - source_id: source-birdclef-2026-1st-writeup
        locator: "Solution Overview — TLDR; Self-training; Models; Postprocessing"
        support_summary: "The write-up presents the distillation-plus-self-training recipe, the caps and injector separation, the diversity rationale and the validation-tuned post-processing."
      - source_id: source-birdclef-2026-3rd-writeup
        locator: "Training — model families; Closing"
        support_summary: "The write-up presents the two public-recipe families and the closing statement that the author's own ideas could not beat shared methods."
    supports_claim_refs:
      - solution-birdclef-2026-1st#selftraining-01
      - solution-birdclef-2026-1st#distillation-01
      - solution-birdclef-2026-1st#validation-01
      - solution-birdclef-2026-3rd#families-01
      - solution-birdclef-2026-3rd#ensemble-01
      - solution-birdclef-2026-3rd#own-ideas-01
    reproduction_ids: []
    conditions: "Editorial synthesis of two reviewed accounts; the 2nd-place write-up was excluded from evidence per the audit brief and its content could alter the comparative picture."
    limitations: "Two solutions cannot establish a general procedure; neither account isolates every ingredient with controlled ablations."
  - id: gaps-01
    statement: "This evidence map is bounded by source gaps — the official overview's Description and Evaluation sections did not render in any of the five 2026-12-07 proxy fetches (a stable gap; the closest Wayback snapshot is an SPA shell), the rendered leaderboard page omits the rank-1 row (filled by the competition API), the rules render contains only the Foundational Rules, the 2nd-place write-up's render state conflicts between the audit brief's 581-byte stub finding and this pass's 16.6 KB full render (excluded from evidence per the brief), only 2 of the 41 API-confirmed write-ups were reviewed, and no training code or compute documentation exists for either reviewed team — so the remaining write-ups, the 2nd-place account and the upstream recipe resources are leads, not evidence."
    kind: editorial-inference
    evidence:
      - source_id: source-birdclef-2026-official-overview
        locator: "Five 2026-12-07 fetches; Wayback availability check"
        support_summary: "Every overview fetch rendered only the Working Note sections; the 2026-10-19 Wayback snapshot returns only the page shell."
      - source_id: source-birdclef-2026-official-leaderboard
        locator: "Final standings render"
        support_summary: "The rendered page begins at rank 2; the rank-1 row is absent from this render."
      - source_id: source-birdclef-2026-2nd-writeup
        locator: "Render-state record, 2026-12-07"
        support_summary: "The audit brief reported a 581-byte stub for the farid-listed 2nd-place URL, while this pass's canonical-route fetch rendered a 16.6 KB body; the conflict is recorded and the source is excluded from evidence."
      - source_id: source-birdclef-2026-official-leaderboard-api
        locator: "teams array"
        support_summary: "41 teams carry write-up URLs; only ranks 1 and 3 were reviewed."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Coverage statement as of the 2026-12-07 inspection pass."
    limitations: "Additional write-ups may change the comparative picture; they were not inspected."
---

# BirdCLEF+ 2026: Perch v2 distillation, capped noisy-student self-training, and shared-recipe assembly under a ROC AUC metric

## At a glance

BirdCLEF+ 2026 (Kaggle id 129329, March–June 2026; host Cornell Lab of Ornithology, cloned from BirdCLEF+ 2025 per the competition API) asked participants to identify which of 234 species — birds, amphibians, mammals, reptiles and insects — are calling in recordings from the Brazilian Pantanal [claim:task-01]. Scoring ran on roughly 600 hidden one-minute test soundscapes delivered to the notebook at submission time, evaluated as a Birdclef ROC AUC, maximized, implemented as a custom evaluation kernel under the Evaluation tab [claim:metric-01]. The instructive part is the recipe war between two documented podium accounts: the 1st-place team (Nikita Babych) distilled CNN backbones from Perch v2 embeddings with a cosine loss, fine-tuned them, and then ran multi-iterative noisy-student self-training guarded by capped pseudo-label sums and a separate labeled-soundscape injector, finishing with a ten-member rank-blended ensemble [claim:lesson-01]; the 3rd-place team (kapenon) assembled a three-model weighted ensemble from two public-recipe families — fine-tunes of the BirdCLEF 2025 2nd-place SED recipe and a Perch v2 knowledge-distillation model based on a public distilled-SED baseline — and states that "My own ideas could not beat methods based on publicly shared information" [claim:lesson-01]. Unlike the 2020 Birdsong competition this guide's sibling covers, 2026 shipped expert-labeled soundscapes for validation — the 1st-place author calls validation "something new to BirdCLEF lore" — and reports those splits giving a stable tuning signal [claim:domainshift-01]. This is an advanced audio case: a strong pretrained teacher, extreme class imbalance across a multi-taxon label space, and hidden test data delivered at scoring time.

**Coverage:** reviewed. Two solution records are registered — 1st place (Nikita Babych, solo) and 3rd place (kapenon, solo) — each backed by its write-up and published inference artifacts, plus five official competition sources (overview render, data page, rules page, leaderboard page, competition and leaderboard APIs), the meta-Kaggle inventory row and the curated farid discovery index. Official pages were inspected through the r.jina.ai rendering proxy on 2026-12-07; the APIs were inspected as direct JSON GETs the same day. The API confirms 41 teams published write-ups; the farid index lists 24 of them; only the two reviewed top teams have structured records, and the remaining write-ups — including the 2nd-place account, which rendered fully in this pass but is excluded from evidence per the audit brief — are leads, not evidence [claim:gaps-01].

**Suggested first experiment — editorial inference:** before attempting iterative self-training, verify on your own validation splits whether pseudo-labeling helps at all: the 1st-place author reports that adding uncapped pseudo-labels to distilled models was "much worse than using no PL at all", and that his gains returned only with capped label sums and non-overlapping injectors. A bounded first experiment is to train one Perch-distilled SED baseline on focal data only, add a single round of pseudo-labels with a capped label sum, and compare on two labeled-soundscape validation splits (a site holdout and a species-coverage split, mirroring the 1st-place design) before committing to multiple iterations [View evidence](#evidence-solution-birdclef-2026-1st-selftraining-01). This is a design sketch supported by [claim:lesson-01], not a reproduction, and it presumes access to labeled soundscapes of sufficient size.

## Evidence summary

Two independent top-team accounts were inspected live on 2026-12-07. The 1st-place pipeline is a two-phase recipe: cosine-embedding distillation of the backbone from Perch v2 (one model from AudioProtoPNet-5-BirdSet-XCL), then end-to-end fine-tuning, followed by multi-iterative noisy-student self-training in which pseudo-label sums are capped below the focal label sum, labeled soundscapes and pseudo-labeled soundscapes are injected on separate batch samples, and Site-22 species absent from the labeled soundscapes are masked; the final submission blends nine fine-tuned models (weight 0.8) with Perch v2's native linear head (weight 0.2) after per-class rank transforms, scoring private 0.96574 [View evidence](#evidence-solution-birdclef-2026-1st-distillation-01). The 3rd-place pipeline is an assembly: a pseudo-label-free and a pseudo-labeled fine-tune of the BirdCLEF 2025 2nd-place recipe (efficientnetv2_s, mel 128) plus a Perch-v2 distillation model (seresnext26t, mel 256), weighted 0.4/0.2/0.4, with site/hour prior-fusion post-processing counted from the labeled soundscapes CSV, scoring private 0.95992 [View evidence](#evidence-solution-birdclef-2026-3rd-families-01). Known gaps (2026-12-07 inspection): the official overview's Description and Evaluation sections did not render in five fetches (stable gap), the rendered leaderboard page omits the rank-1 row (API-filled), the rules render is Foundational-only, the 2nd-place write-up's render state conflicts with the audit brief's stub finding, and only 2 of 41 write-ups were reviewed [claim:gaps-01]. The bounded lesson is stated in its own section below.

## Problem, data, and evaluation

The task is multi-taxon soundscape classification: for each 5-second window of a test soundscape, predict presence probabilities across 234 species columns spanning Aves, Amphibia, Mammalia, Insecta and Reptilia, with most insect species occurring as sonotypes rather than identified species [claim:task-01]. Training audio is a mix of short individual-animal recordings from xeno-canto and iNaturalist (train_audio) and additional field soundscapes from roughly the same recording locations, some of which are labeled by expert annotators in train_soundscapes_labels.csv at 5-second segment granularity [claim:data-01]. The coverage caveats matter for validation: some hidden-test species may only have training samples in the labeled soundscapes, and train_soundscapes recordings do not overlap the hidden test in date or time [claim:lss-coverage-01]. The 1st-place author's TLDR formalizes the data split used by the winning recipe as focal data, labeled soundscapes (LSS) and unlabeled soundscapes (USS).

The metric is recorded as Birdclef ROC AUC, maximized, in both the competition API (custom evaluation kernel 52665836, "defined under the 'Evaluation' tab") and the machine-imported inventory row; the official overview's Description and Evaluation sections did not render in any of the five 2026-12-07 fetches, so the official aggregation wording is a render gap, and the only author-side description in the reviewed sources is the 3rd-place write-up's "macro ROC-AUC" framing [claim:metric-01]. The public leaderboard uses 34% of the test data per the API, implying a roughly 66% private split; the rendered leaderboard page does not state this [claim:split-01]. The rules determine winners solely by private leaderboard ranking, prohibit hand labeling or human prediction of validation/test data, deem publicly shared competition code OSI-licensed without commercial-use limits, and bar private sharing outside teams; the API records 5 submissions per day with 2 scored, and the rendered rules page contained only the Foundational Rules [claim:rules-01]. The overview's rendered Working Note section additionally documents a CLEF working-note track with a $5,000 prize and June–July 2026 paper deadlines [claim:workingnote-01].

## Approaches

The 1st-place solution extends the author's own BirdCLEF 2025 1st-place recipe ("Noisy Student Is All You Need"; that write-up was not inspected here and remains a lead). Every model first distills its backbone from the teacher's embeddings through a linear projection head with a cosine loss — Perch v2 as teacher for nine members, AudioProtoPNet-5-BirdSet-XCL for one — then fine-tunes end-to-end at low LR, re-distilling per head/label design because re-distillation with different seeds adds diversity [View evidence](#evidence-solution-birdclef-2026-1st-distillation-01). Audio is sliced into 5-second abs-max-normalized chunks; models longer than 5 seconds did not work well this year. Self-training injects pseudo-labeled USS on 0.75 of batch samples with a 0.75 label-sum cap and labeled soundscapes on separate samples with a 0.5 label-sum cap, never both on one sample, and masks Site-22 species absent from the LSS; tracked on a two-seed eca_nfnet_l0 SED pair, leaderboard scores moved 0.935 → 0.946 → 0.950 over zero, one and two iterations, dipping to 0.949 at three [View evidence](#evidence-solution-birdclef-2026-1st-selftraining-01). The final ensemble holds ten members across four backbone families, SED and MLP heads, and target/extended-Amphibia-Insecta/genus label spaces, plus Perch v2's native linear head over 203 overlapping targets; predictions are rank-transformed per class column and blended 0.8/0.2, with the Perch member contributing most on species the labeled soundscapes never teach [View evidence](#evidence-solution-birdclef-2026-1st-rank-blend-01).

The 3rd-place solution assembles two families. "2025-2nd FT" fine-tunes the checkpoint of the BirdCLEF 2025 2nd-place SED recipe (tf_efficientnetv2_s_in21k + attention head, 234 classes, 5-second windows, mel 128, BCE+Focal, AdamW, 20 epochs, wave mixup/SpecAugment/RandomFiltering/rare-species upsampling); "Perch KD" distills from Perch v2 as teacher on seresnext26t with mel 256, based on tuckerarrants' public Distilled SED Baseline (discussion 694479, not inspected here). Both cited upstream resources remain leads. Pseudo-labeling ran for a single round only — the FT member's labels came from a no-PL source model, the KD member's from a three-model ensemble — with unlabeled windows sampled at 1/sqrt(site_count) to reduce site bias [View evidence](#evidence-solution-birdclef-2026-3rd-pseudo-labels-01). The final ensemble weights the pseudo-label-free FT member 0.4 (folds 0–4, TTA on), its pseudo-labeled variant 0.2 (folds 1 and 3, TTA off) and the Perch KD member 0.4 (folds 0–4, TTA off), because the cross-family pair "raised the score the most" [View evidence](#evidence-solution-birdclef-2026-3rd-ensemble-01). Post-processing fuses site/hour/site×hour species priors counted from train_soundscapes_labels.csv with count-based shrinkage and a 0.2 logit fusion weight, then applies file-confidence scaling, rank-aware scaling and adaptive delta smoothing — a chain the author states is "based heavily on public notebooks" whose originals could not be found [View evidence](#evidence-solution-birdclef-2026-3rd-postproc-01).

## Validation strategy

The 1st-place author validated on the labeled soundscapes with two complementary splits whose scores were averaged: a Site-22 split (all Site 22 samples moved into train; validate on the remaining sites to check unseen-site generalization) and a greedy split (maximize species coverage in validation while keeping at least one sample per species in train). He reports the signal was not perfectly correlated with the leaderboard but stable enough to tune training and post-processing — and states the validation-chosen parameters outperformed parameters readjusted specifically for the leaderboard [View evidence](#evidence-solution-birdclef-2026-1st-validation-01). The 3rd-place author documents no validation metric: each family trains 5 folds with no documented assignment or grouping, and no CV-versus-leaderboard relationship is reported [View evidence](#evidence-solution-birdclef-2026-3rd-final-result-01). The competition's labeled-soundscapes coverage caveat — some hidden-test species may appear only in labeled soundscapes — means any LSS-based validation can be blind to soundscape-only species [claim:lss-coverage-01]; the 2nd-place account (excluded per the brief) reportedly describes validation as unreliable with LB as the main signal, which is recorded as a render-state conflict, not evidence [claim:gaps-01].

## Top-solution comparison

| Rank | Team | Score (private) | Base recipe | Validation | Decisive technique |
| --- | --- | --- | --- | --- | --- |
| 1 | Nikita Babych | 0.96574 | Own 2025 noisy-student recipe + Perch v2 distillation | Two averaged LSS splits (site holdout + species coverage) | Capped multi-iterative self-training; 0.8/0.2 rank-blend with Perch native head |
| 3 | kapenon | 0.95992 | BirdCLEF 2025 2nd-place FT + public Perch KD baseline | 5 folds, undocumented assignment; no CV-LB report | Cross-family weighted ensemble; prior-fusion post-processing |

The two approaches diverge on provenance: the 1st place rebuilt a personal recipe around a new teacher with disciplined self-training, while the 3rd place explicitly assembled public methods. Both nonetheless converged on the same two ingredients — a pretrained bioacoustics teacher distilled into CNNs, and pseudo-labeling over soundscape data — with ensemble decorrelation (different backbones, heads, label spaces, mel specs) as the shared final lever [claim:lesson-01]. The rank-2 account is absent from this comparison per the audit brief; the comparison is therefore between the reviewed 1st- and 3rd-place accounts only [claim:gaps-01].

## Decisive techniques and evidence

Three techniques carry the comparative weight. First, capped pseudo-label sums on distilled models: the 1st-place author reports uncapped pseudo-labels on pre-distilled models were "much worse than using no PL at all", and the fix — capping the PL label sum at 0.75 below the focal sum, with LSS and PL injectors on separate samples — restored the 2025 recipe's gains, moving a tracked two-seed pair from 0.935 to 0.950 across two iterations [View evidence](#evidence-solution-birdclef-2026-1st-selftraining-01). Second, teacher-embedding distillation as the entry ticket: the same author reports the no-Perch self-training route reached only 0.931 and was abandoned once agent-written Perch-only shared notebooks proved competitive, while distillation reached 0.935+ without self-training [View evidence](#evidence-solution-birdclef-2026-1st-distillation-01). Third, cross-family ensemble diversity: the 3rd-place author reports the Perch KD ↔ 2025-2nd FT pair (different mel specs and architectures) "raised the score the most", while the same-architecture pseudo-labeled member was downweighted to 0.2 [View evidence](#evidence-solution-birdclef-2026-3rd-ensemble-01).

Smaller documented gains: the 1st-place genus-level member added ~0.001–0.002 at the 0.96+ plateau, and Site-22 non-LSS species masking added ~0.002 — both author-reported, neither isolated by a controlled ablation [View evidence](#evidence-solution-birdclef-2026-1st-genus-01). The 1st-place Perch-native blend member scores only ~0.9 on LSS-overlap species yet contributes most of the blend's boost on non-LSS species [View evidence](#evidence-solution-birdclef-2026-1st-rank-blend-01).

## Unsuccessful approaches

The 1st-place team documents four abandoned directions: extra Xeno-Canto/iNaturalist data for target species made results "consistently worse" (the Amphibia/Insecta specialist is the sole exception, trained on the author's 2025 extra dataset); models longer than 5 seconds did not work well this year; uncapped pseudo-labels on distilled models were fatal; and the no-Perch self-training route reached only 0.931 [View evidence](#evidence-solution-birdclef-2026-1st-external-data-01). The 3rd-place team documents one: the author's own ideas "could not beat methods based on publicly shared information", with no individual failed experiment enumerated [View evidence](#evidence-solution-birdclef-2026-3rd-own-ideas-01). These are author-reported summaries, not measured ablations.

## Compute and reproducibility

Both reviewed solutions are code-available but unexecuted, and both are inference-only disclosures: neither team published training code, hardware or total compute. The 1st-place inference notebook (Apache 2.0) ran in 5m30s (329.8-second successful log line) and displays private 0.96574, with inputs listing the competition, the perchv2_onnx dataset and the author's models (786.27 MB, 9 files) and inference-source (172.02 kB, 19 files) datasets [View evidence](#evidence-solution-birdclef-2026-1st-inference-resource-01). The 3rd-place submission notebook (Apache 2.0) ran in 1m16s (75.6-second successful log line), displays private 0.95992, and lists three model datasets matching the write-up's families plus an OpenVINO notebook; the write-up states inference runs on the OpenVINO runtime with IR-format models [View evidence](#evidence-solution-birdclef-2026-3rd-inference-resource-01). Neither rendered notebook metadata shows an accelerator, so inference hardware class is unknown. The 1st-place solution's reproducibility depends on the external Perch v2 weights (google/bird-vocalization-classifier) and AudioProtoPNet-5-BirdSet-XCL, whose license conditions were not re-verified; the 3rd-place solution's depends on upstream public checkpoints that were not inspected.

## Bounded lesson

Where a strong pretrained teacher exists and labels are scarce, the documented differentiation on this competition's podium is recipe discipline, not architecture novelty. The 1st place won by rebuilding a known self-training recipe around Perch v2 distillation and guarding pseudo-labels with capped label sums, non-overlapping injectors and design diversity — and its author reports validation-split tuning beat leaderboard probing. The 3rd place reached the podium by assembling public recipes and states his own ideas could not beat them [claim:lesson-01]. The bounded lesson for a participant: before inventing a new architecture for a teacher-rich bioacoustics task, establish the distillation-plus-capped-pseudo-label baseline and test whether your validation splits track the leaderboard — because the reviewed evidence cannot separate a robust procedure from ensemble luck, and the 3rd-place account explicitly credits shared methods over novelty.

## Suggested first experiment

Train one Perch-v2-distilled SED baseline on focal data only, then add a single round of pseudo-labels over unlabeled soundscapes with a capped label sum (0.75 in the reviewed recipe), and compare against the no-pseudo-label baseline on two labeled-soundscape validation splits — a site holdout and a species-coverage greedy split, mirroring the 1st-place design [View evidence](#evidence-solution-birdclef-2026-1st-validation-01). Stop criterion: if the capped-PL variant does not beat the baseline on both splits, do not proceed to iterative self-training; the reviewed evidence shows uncapped PL is fatal and iterative gains appeared only after the caps were fixed. This is a design sketch supported by [claim:lesson-01], not a reproduction, and it presumes labeled soundscapes of sufficient size and a submission budget to confirm on the leaderboard.

## Transferable lessons and limits

- Distillation from a pretrained bioacoustics teacher (Perch v2) is documented as the competitive entry point in both reviewed accounts; whether it generalizes beyond bird/amphibia/insect audio is untested here.
- Pseudo-labeling helps only under caps and separation: uncapped PL on distilled models was reported fatal, and the 3rd place used single-round PL while the 1st place used two iterations — iteration count is edition-specific.
- The 0.8/0.2 rank-blend with the teacher's native head is calibrated to this competition's 234-class overlap structure (203 overlapping targets); the weight is author-chosen without a sweep.
- LSS-based validation splits (site holdout + species coverage) are specific to competitions that ship labeled soundscapes; the 2020 Birdsong edition had no such splits and its top teams reported CV-LB mismatch, so do not assume validation reliability transfers across editions.
- Neither reviewed team published training compute, so no budget claim can be made from these records; the inference notebooks are fast (1–6 minutes) but their hardware is undocumented.
- External pretrained dependencies (Perch v2 weights, AudioProtoPNet) make reproducibility disclosure-dependent; the 3rd place's upstream recipes were not inspected.

## Relationship to the Cornell Birdsong guide

This edition differs from the published [Cornell Birdsong Recognition evidence map](/competitions/birdsong-recognition/) in ways that matter for comparison. Different year and region: 2020 North American sites versus the 2026 Brazilian Pantanal. Different label space: 264 bird species versus 234 multi-taxon classes including insect sonotypes. Different metric: micro-averaged F1 (Birdsong) versus Birdclef ROC AUC (2026), whose official wording is itself a render gap here. Different validation regime: the 2020 edition had no validation set and its top teams reported local validation did not track the leaderboard, while 2026 shipped expert-labeled soundscapes — the 1st-place author's "introducing something new to BirdCLEF lore - Validation!!" — and reports a stable, usable validation signal. Different winning techniques: 2020 combined a DenseNet121 sound-event ensemble (no external data) with ResNeXt/ResNeSt spectrogram classifiers (external audio), whereas 2026's podium is built on Perch v2 distillation, noisy-student self-training and rank blending. The shared threads are ensemble diversity, soundscape-domain adaptation through test-domain injection, and post-processing smoothing; the 2026 competition was cloned from BirdCLEF+ 2025 (API field), and the 1st-place author references his own 2025 1st-place write-up as the basis — that 2025 account is a lead, not inspected evidence here.

## Source limitations

- The official overview's Description and Evaluation sections did not render in any of the five 2026-12-07 proxy fetches (root ×3 byte-identical, /overview, /overview/evaluation); the closest Wayback snapshot (2026-10-19) returns only the SPA shell. The metric wording rests on the competition API, the inventory row and the 3rd-place write-up's "macro ROC-AUC"; the exact aggregation is not confirmed by an official rendered source.
- The rendered leaderboard page omits the rank-1 row; the API supplies it, corroborated by the 1st-place notebook's displayed private score. Only one page render was fetched (no same-day re-check) because the API fully covers the standings and agrees with every rendered rank.
- The rules render contains only the Foundational Rules; competition-specific rules sections did not appear, so page-level submission limits and external-data terms are partial (limits come from the API).
- The 2nd-place write-up rendered a full 16.6 KB body via the canonical route on 2026-12-07, conflicting with the audit brief's 581-byte stub finding for the farid-listed URL; the conflict is recorded and the source is excluded from evidence per the brief.
- Only 2 of the 41 API-confirmed write-ups were reviewed; the farid index lists 24 links, of which the 1st- and 3rd-place entries were verified.
- The 3rd-place write-up cites the BirdCLEF 2025 2nd-place write-up, tuckerarrants' Distilled SED Baseline discussion (694479) and unattributed public notebooks; none were inspected. The 1st-place write-up cites the author's 2025 1st-place write-up; not inspected.
- Kaggle notebook and dataset pages were inspected as rendered metadata (runtime, log, scores, license, file listings); code cells, model files and dataset contents were not read or downloaded.
- No data, weights, notebooks or code were downloaded or executed for this record.

## Unresolved questions

- What exact aggregation does the Birdclef ROC AUC evaluation kernel apply (macro vs weighted ROC AUC across the 234 labels)? The official Evaluation text did not render.
- Why does the rendered leaderboard page omit the rank-1 row — is the render intermittent or is the row permanently hidden — and does a same-day re-check reproduce the omission?
- What did the 2nd-place team (tennogh, 0.96013) actually do, given the render conflict between the audit brief's stub finding and this pass's full render? Its account could change the lesson if included.
- Did any of the other 39 write-up teams use external audio, and under what disclosure?
- How did the working-note track's accepted papers relate to the winning solutions?
- What training compute did either reviewed team use, and is the 1st-place recipe reproducible from the published inference artifacts alone?

## Sources, gaps, and corrections

Sources registered for this record: the competition API and leaderboard API (direct JSON GETs); the official overview, data, rules and leaderboard page renders; the meta-Kaggle inventory row for id 129329; the farid curated discovery index; the 1st-place write-up, inference notebook, models dataset and inference-source dataset; the 3rd-place write-up and submission notebook; and the 2nd-place write-up as an excluded lead with its render-state record. All were inspected live on 2026-12-07 (r.jina.ai rendering proxy for Kaggle pages at ~12s pacing; direct curl for the Kaggle APIs, raw.githubusercontent.com and Wayback); access status, locator notes and dated render states are recorded per source. No overlay row is added for this draft, the guide-card published count is unchanged, and no inventory level/label/status is flipped — the publication flip (status, editorial_status, reviewer receipts, solution statuses, overlay row, guide-card count) is applied by the editorial lead as a mechanical post-approval commit. This record is a pre-publication draft in editorial review with null reviewer receipts, per the Level 2 draft convention.