---
# Competition guide — see templates/competition.md and docs/content-model.md.
# Drafted 2026-12-09; published after exact-head independent review per
# docs/editorial-workflow.md, with reviewer identity and date recorded in
# the frontmatter below.
schema_version: 1
id: competition-cafa-6-protein-function-prediction
slug: cafa-6-protein-function-prediction
status: published
title: CAFA 6 Protein Function Prediction
summary: >-
  A Level 2 evidence map of the documented top solutions for predicting Gene Ontology terms of
  proteins — a prospective bioinformatics task scored by information-accretion-weighted F-max:
  a seven-source learning-to-rank system (first), a Py-Boost/GCN stacker extended from CAFA5 with
  articles TF-IDF (second), a reproduction of the CAFA5 second-place codebase (third), a
  five-method ensemble whose public-LB overfitting sent the prize to its weaker pure Py-Boost run
  (fourth), and a tri-head Conv1D with True Path Rule propagation (41st) — converging on protein
  language models, homology/structure label transfer, GO hierarchy consistency, and
  multi-source ensembling, with official final scores available for the top six.
short_summary: "Top CAFA 6 protein-function solutions: protein LMs, homology transfer, GO hierarchy consistency, and ensembling under weighted F-max."
reviewed_by: review-cafa6-243 subagent qwen4-35b-a3b
reviewed_at: '2026-12-09'
meta_kaggle_id: '116062'
kaggle_bible_completeness_level: 2
kaggle_bible_completeness_label: evidence-map
editorial_status: published
kaggle_slug: cafa-6-protein-function-prediction
competition_url: https://www.kaggle.com/competitions/cafa-6-protein-function-prediction
end_date: '2026-06-01'
coverage: reviewed
modalities:
  - text
tasks:
  - multilabel-classification
dataset_characteristics:
  - hierarchical
  - imbalanced
  - sparse
  - distribution-shift
  - external-data
metrics:
  - id: cafa6-wfmax
    name: CAFA 6 weighted F-max (cafa6_metric_final)
    direction: maximize
    aggregation: >-
      The maximum F1-measure computed from information-accretion (IA)-weighted precision and
      recall on each of the three subontology test sets (Molecular Function, Biological Process,
      Cellular Component), per the full evaluation mode of Jiang et al. (2016); the three
      subontology maxima are combined as an arithmetic mean, and the resulting values for the
      no-knowledge, limited-knowledge, and partial-knowledge target subtypes are combined again
      as an arithmetic mean into the final score. The competition API names the metric
      cafa6_metric_final with isMax true; scores are truncated to 5 decimals.
    source_id: source-cafa6-official-overview
solution_ids:
  - solution-cafa6-1st
  - solution-cafa6-2nd
  - solution-cafa6-3rd
  - solution-cafa6-4th
  - solution-cafa6-41st
practice_ids:
  - practice-sparse-label-metric-alignment
  - practice-submission-checks
source_ids:
  - source-cafa6-official-meta
  - source-cafa6-leaderboard-api
  - source-cafa6-official-overview
  - source-cafa6-official-data
  - source-cafa6-official-rules
  - source-cafa6-official-leaderboard
  - source-cafa6-1st-writeup
  - source-cafa6-2nd-writeup
  - source-cafa6-3rd-writeup
  - source-cafa6-4th-writeup
  - source-cafa6-5th-writeup
  - source-cafa6-6th-writeup
  - source-cafa6-41st-writeup
  - source-cafa6-2nd-code
  - source-cafa6-3rd-code
  - source-cafa6-cafa5-code
  - source-cafa6-protboost-paper
  - source-cafa6-discovery-index
claims:
  - id: task-01
    statement: >-
      CAFA 6 Protein Function Prediction (Kaggle id 116062, enabled 2025-10-15, deadline
      2026-06-01) asked participants to predict Gene Ontology terms in the three subontologies
      (Molecular Function, Biological Process, Cellular Component) for proteins in a provided test
      superset. It was a prospective ("future data") competition: the scored test sets consist of
      test-superset proteins that accumulated experimental annotations between the submission
      deadline and evaluation — three subontology-specific test sets — and final leaderboard
      scores were calculated after the curation phase. The training set contains proteins with at
      least one experimentally determined GO term in at least one subontology, and those proteins
      may also appear in the test superset.
    kind: source-reported
    evidence:
      - source_id: source-cafa6-official-overview
        locator: Important Note; Background; Evaluation Metrics sections
        support_summary: The overview states the prospective design, the test-superset-to-test-set construction per subontology, the post-deadline annotation accumulation, and the post-curation final scoring.
      - source_id: source-cafa6-official-data
        locator: Training Set; Test Set sections
        support_summary: The data page states the training-label evidence basis and that the test set is unknown at competition start.
      - source_id: source-cafa6-official-meta
        locator: deadline and dateEnabled JSON fields
        support_summary: The API records the 2025-10-15 enable date and 2026-06-01T23:59:00Z deadline.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Official competition framing; the annotation-curation window ran between the 2026-06-01 deadline and evaluation, with the private leaderboard released 2026-06-02.
    limitations: Does not establish any solution's validation recipe; the inspected sources do not enumerate which proteins entered the final test sets.
  - id: metric-01
    statement: >-
      Submissions were evaluated on cafa6_metric_final (maximize): the maximum F1-measure from
      information-accretion-weighted precision and recall is computed on each of the three
      subontology test sets per Jiang et al. (2016) full evaluation mode; the three subontology
      maxima are arithmetically averaged, and the no-knowledge, limited-knowledge, and
      partial-knowledge subtype results are arithmetically averaged again into the final score.
      Weights ia(f) are organizer-provided (IA.tsv); the official evaluation code is the
      CAFA-evaluator-PK repository.
    kind: source-reported
    evidence:
      - source_id: source-cafa6-official-overview
        locator: Evaluation Metrics section
        support_summary: The overview gives the weighted-F1 definition, the Jiang et al. reference, the two-level arithmetic-mean aggregation, the knowledge-subtype structure, and the evaluation-code link.
      - source_id: source-cafa6-official-meta
        locator: evaluationAlgorithm JSON field
        support_summary: The API names the metric cafa6_metric_final with isMax true.
      - source_id: source-cafa6-official-data
        locator: Information accretion file description
        support_summary: The data page states IA.tsv contains the per-term information-accretion weights used to weight precision and recall.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Historical competition metric; no team publishes a per-subontology or per-knowledge-type decomposition in the inspected sources.
    limitations: The aggregate score hides which subontology or knowledge subtype drove a placement; comparisons between teams rest on the single aggregate.
  - id: leaderboard-split-01
    statement: >-
      The public leaderboard used approximately 50% of the test data (leaderboardPercentage 50)
      computed over a relatively small selection of proteins from the test superset provided by
      the UniProtKB team but not available in UniProtKB or other public databases; the organizers
      stated that distribution shift between the leaderboard sample and the final evaluation
      sample is to be expected and encouraged participants to maximize generalization and use the
      leaderboard only as a rough indicator. The private leaderboard was released 2026-06-02.
    kind: source-reported
    evidence:
      - source_id: source-cafa6-official-overview
        locator: Leaderboard section
        support_summary: The overview describes the small-selection leaderboard proteins, the expected distribution shift, and the rough-indicator guidance.
      - source_id: source-cafa6-official-meta
        locator: leaderboardPercentage, publicLeaderboardDisclaimerMessage, privateLeaderboardReleaseDate JSON fields
        support_summary: The API records the 50% split, the same distribution-shift disclaimer text, and the 2026-06-02 private release.
      - source_id: source-cafa6-official-leaderboard
        locator: split description line
        support_summary: The rendered leaderboard page states the private leaderboard is calculated with approximately 50% of the test data.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Official scoring structure; the disclaimer is the documented backdrop for the fourth-place team's public-LB overfitting account.
    limitations: The inspected sources do not state how many proteins the leaderboard sample contained or which proteins were in the final test sets.
  - id: closed-01
    statement: >-
      The competition closed at the 2026-06-01T23:59:00Z deadline; submissions are disabled, the
      final leaderboard has been verified, the leaderboard page states the competition has
      completed and reflects final standings, and the team-file deadline ran to 2026-07-31.
    kind: source-reported
    evidence:
      - source_id: source-cafa6-official-meta
        locator: deadline, disableSubmissions, finalLeaderboardHasBeenVerified, teamFileDeadline JSON fields
        support_summary: The API records the deadline, disabled submissions, the verified-final flag, and the July team-file deadline.
      - source_id: source-cafa6-official-leaderboard
        locator: completion banner
        support_summary: The rendered leaderboard states the competition has completed and reflects final standings.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Official lifecycle records re-inspected 2026-12-08.
    limitations: A completed leaderboard reflects post-curation annotation accumulation, not a future-time generalization test of the models.
  - id: prizes-rules-01
    statement: >-
      The competition offered USD 50,000 across six prizes ($15,000 first, $10,000 second,
      $8,000 third, $7,000 fourth, $5,000 fifth and sixth); the sponsor is Iowa State University
      of Science and Technology and the hosting organization is CAFABio (Critical Assessment of
      Functional Annotation). The rules capped teams at five, allowed five submissions per day
      with up to two final submissions, limited Competition Data to non-commercial and academic
      research use, permitted external data subject to a "reasonably accessible to all / minimal
      cost" Reasonableness Standard, set an MIT open-source winner license, determined potential
      winners solely by private-leaderboard ranking, and required winning solutions to be
      version-controlled and archived (e.g., Zenodo).
    kind: source-reported
    evidence:
      - source_id: source-cafa6-official-rules
        locator: Competition-Specific Terms (prize block, sponsor, winner license, data access); Competition-Specific Rules 1–6; General Rules 7 (Determining Winners) and 8.3 (winner usability)
        support_summary: The rules state the prize breakdown and sponsor, the team/submission limits, the data-use and external-data terms, the MIT winner license, private-leaderboard winner determination, and the version-control/archiving requirement.
      - source_id: source-cafa6-official-meta
        locator: numPrizes, reward, organization JSON fields
        support_summary: The API records six prizes, a USD 50000 reward, and the CAFABio organization.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Historical contest terms re-inspected 2026-12-08; not legal advice.
    limitations: Not every eligibility condition in the linked rules is summarized; prize-payout mechanics are outside the inspected sources.
  - id: participation-01
    statement: >-
      The competition API records totalTeams 2259 (with isTeamCountOverridden true), 2538
      competitors, 9,108 joined users, and 3,747 submissions; the leaderboard service returns
      2,177 team entries of which 2,172 carry ranks, and the rendered leaderboard page ends with
      a "50 - 2177" summary line. The curated discovery index lists 2,259 teams. The counts are
      recorded as returned and not reconciled.
    kind: source-reported
    evidence:
      - source_id: source-cafa6-official-meta
        locator: totalTeams, totalCompetitors, totalJoinedUsers, totalSubmissions, isTeamCountOverridden JSON fields
        support_summary: The API records the participation totals and the team-count override flag.
      - source_id: source-cafa6-leaderboard-api
        locator: teams list length and ranked-row count
        support_summary: The leaderboard service returns 2,177 team entries, 2,172 of which carry a rank field.
      - source_id: source-cafa6-official-leaderboard
        locator: footer line
        support_summary: The rendered page ends with "50 - 2177".
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Counts as returned on 2026-12-08; the override flag means the displayed team count is curated rather than raw.
    limitations: The ticket snapshot for this batch cited 2,172 teams, which matches the API's ranked-row count; the discrepancy between 2,259 (metadata), 2,177 (leaderboard entries), and 2,172 (ranked rows) is recorded without reconciliation.
  - id: data-01
    statement: >-
      The Data tab provides go-basic.obo (the 2025-06-01 GO release, roots GO:0003674/GO:0008150/
      GO:0005575), train_sequences.fasta (Swiss-Prot 2025_03 sequences of 18 June 2025, labeled
      proteins only), train_terms.tsv, train_taxonomy.tsv, IA.tsv (information-accretion weights),
      testsuperset.fasta (accession + taxon ID headers), testsuperset-taxon-list.tsv, and
      sample_submission.tsv. Training annotations come from the UniProtKB release of 18 June 2025
      with experimental, high-throughput, traceable-author-statement (TAS), or curator-inferred
      (IC) evidence, covering eukaryotes plus 13 bacteria and 1 archaea; the absence of an
      annotation does not mean absence of function, and participants may use other data.
    kind: source-reported
    evidence:
      - source_id: source-cafa6-official-data
        locator: Training Set; File Descriptions; Files sections
        support_summary: The data page lists all eight files with their contents, the release provenance, the species composition, and the evidence-code basis of training labels.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Historical Data tab re-inspected 2026-12-08 through a rendering proxy; no files were downloaded or analyzed.
    limitations: The page does not state row counts, file sizes, or the test-superset size; the 224,309-protein test-superset figure comes from the third-place write-up, not the official page.
  - id: submission-01
    statement: >-
      The submission file (submission.tsv) is headerless tab-separated protein/GO-term/score
      triples; scores must lie in (0, 1.000] with up to 3 significant figures; one target may not
      be associated with more than 1,500 terms across MF/BP/CC combined; predictions not
      propagated to ontology roots are recursively propagated by assigning each parent the maximum
      of its children's scores; invalid GO terms are automatically excluded; unlisted proteins are
      assumed to have all predictions 0. An optional free-text prediction task (up to five lines
      per protein, 3,000 characters) was unscored during the competition, evaluated 9–12 months
      after the deadline via LLM-then-human phases, and not prize-relevant.
    kind: source-reported
    evidence:
      - source_id: source-cafa6-official-overview
        locator: Submission File; Optional Free Text Prediction; Evaluation of Textual Predictions sections
        support_summary: The overview states the format, score range, 1,500-term cap, automatic propagation, invalid-term exclusion, zero-filling, and the optional text task's deferred evaluation.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Official submission rules; the automatic root-propagation means unpropagated predictions are repaired at evaluation time.
    limitations: The inspected sources do not state what happened to submissions exceeding the 1,500-term cap beyond the rule text.
  - id: approach-1st-01
    statement: >-
      First place (GOAlpha — Hancheng Liu, Tianyang Huang, Huiying Yan, ZhuLab at Fudan University)
      integrated seven component methods — BLAST-KNN, Net-KNN, FoldSeek-KNN, SVM-ESM2,
      LR-InterPro (118,677-dimensional InterProScan binary features), GOXML, and GORetriever —
      with GO term frequency and a 21-dimensional species encoding under an XGBoost-based
      Learning-to-Rank framework; the authors validated on a 1,000-protein benchmark sampled to
      mimic the test-set species distribution and report that sequence-based components were the
      strongest standalone performers.
    kind: source-reported
    evidence:
      - source_id: source-cafa6-1st-writeup
        locator: A2/A3 Summary; A4 Feature Selections
        support_summary: The write-up lists the seven components, the LTR integration, the species/frequency features, and the species-matched validation benchmark.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: The authors' reported full system; no code repository is linked.
    limitations: Component hyperparameters and LTR training details are not published; see the solution record for limits.
  - id: approach-2nd-01
    statement: >-
      Second place (protein_team — the CAFA5 second-place group) rolled their CAFA5 Py-Boost +
      logistic-regression + NN + GCN-stacker pipeline forward with Train and Train+Old-train data
      variants, a conditional-probability formulation over the GO ontology graph, 38 GOA
      electronic-annotation features, and a PubMed articles TF-IDF embedding (5,000 dimensions,
      one model only, flagged as a minor leakage risk) that the authors identify as the most
      important new update; base models used 5-fold CV while the stacker was fit on all data with
      public-leaderboard reliance the authors openly call bad practice.
    kind: source-reported
    evidence:
      - source_id: source-cafa6-2nd-writeup
        locator: Solution overview; Validation; Stacking with GCN; GO Annotations sections
        support_summary: The write-up describes the CAFA5 lineage, the data variants, the articles TF-IDF pipeline and its caution, the GCN stacker channel design, the GOA features, and the two-part validation protocol.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: The authors' reported pipeline; open-source code linked (Apache-2.0).
    limitations: No numeric final score in the write-up (score is API-anchored); no component ablations published.
  - id: approach-3rd-01
    statement: >-
      Third place (yuanllo153, a junior undergraduate) states the solution is "largely a
      reproduction of the results from the U 900 team's CAFA5-2nd codebase, with only some small
      modifications" — ESM2-650M + ProtT5 embeddings, a 145,382-protein training set merged with
      CAFA5, GCN stacking over Py-Boost/logistic-regression/NN base predictions with GOA channels —
      rising from roughly 300s five months earlier; the author's own documented contributions are
      the propagate-flag observation and ESM-IF structural-embedding experiments that did not
      improve the system.
    kind: source-reported
    evidence:
      - source_id: source-cafa6-3rd-writeup
        locator: Background; Feature engineering; Interesting Finding sections
        support_summary: The write-up states the reproduction basis, the rank climb, the merged training set, the ESM-IF negative results, and the propagate-flag impact.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: The author's account; the reproduced codebase is the CAFA5 second-place project (Apache-2.0).
    limitations: "\"Small modifications\" are not enumerated as a diff; see the solution record for limits."
  - id: approach-4th-01
    statement: >-
      Fourth place (FrOzen777 — Wenbo Dai, individual entry) deployed FoldSeek-KNN (public 0.233),
      Sprof-GO (0.248), an adapted Py-Boost framework from the CAFA5 runner-up team (0.295–0.335,
      ESM2-650M replaced with ESM3-3B, 150,000+ training sequences), a self-developed TRGO
      attention model (0.308–0.334), and forum-shared GOA predictions, then tuned five ensemble
      strategies to a 0.404 public score (25th); the awarded submission was the 0.335 public pure
      Py-Boost run because, per the author, the ensemble overfit the public leaderboard and
      degraded private performance. The author also reports data quality outweighing quantity and
      a 3× RTX 5090 runtime profile.
    kind: source-reported
    evidence:
      - source_id: source-cafa6-4th-writeup
        locator: A.3 Solution Overview; A.6 Key Experimental Findings; A.8 Runtime Consumption
        support_summary: The write-up lists the five methods with public scores, the ensemble-tuning and awarded-submission story, the data-quality conclusion, and the runtime section.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: The author's account of his individual entry; public scores are author-reported.
    limitations: Private scores of the two final submissions are not published separately; see the solution record for limits.
  - id: approach-41st-01
    statement: >-
      41st place (Syed Muhammad Aun Abbas, first silver medal) combined a shared-backbone Conv1D
      network with BP/MF/CC heads over ESM2 + learned taxon embeddings, trained with
      IA-weighted (0.5–1.0 normalized) BCE plus per-aspect positive class weights, validated on a
      single train–test split with Micro-F1, applied GO True Path Rule propagation, and blended
      neural, BLAST, and GOA-propagation predictions by weighted averaging; he reports hierarchical
      post-processing and multi-source integration as the largest gains, GOA as the biggest
      external boost, ESM2-3B as the best embedding variant, and tree-based alternatives
      underperforming on validation.
    kind: source-reported
    evidence:
      - source_id: source-cafa6-41st-writeup
        locator: Overview; Training Strategy; Hierarchical Post-Processing; What Was Important; What I Tried That Didn't Help sections
        support_summary: The write-up describes the architecture, loss, validation, propagation, ensemble, gain ranking, and unsuccessful directions.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: The author's account; no numeric scores published in the write-up.
    limitations: Single-split validation without folds; see the solution record for limits.
  - id: also-documented-01
    statement: >-
      Two further top-place write-ups were inspected and are readable but were not elevated to
      structured solution records in this guide: fifth place (AyPy) describes a NaN-aware weighted
      ensemble of three supervised feature Sets (each an internal MCM-NN + logistic-regression +
      PyBoost mix) plus Foldseek/DIAMOND/PPI kNN label transfer, with a custom
      MultilabelStratifiedGroupKFold validation, MedCPT PubMed embeddings, GOA non-experimental
      annotation features, and SPROF-GO Max Constraint Module/MCLoss; sixth place (Stefan Stefanov)
      describes four heterogeneous-input neural models (ESM2-3B, ProstT5 sequence and 3Di-structure
      embeddings, PubMedBERT text, term-evidence encoders, taxon-lineage transformers) with
      temporal validation across GOA releases 226→229 and a 35-prediction seed/augmentation
      ensemble.
    kind: source-reported
    evidence:
      - source_id: source-cafa6-5th-writeup
        locator: Overview; Cross-validation; Supervised models; kNN sections
        support_summary: The write-up describes the six-source weighted ensemble, the group-aware multilabel CV, the feature Sets, and the MCM/MCLoss design.
      - source_id: source-cafa6-6th-writeup
        locator: Overview; Model Inputs; Training; Ensembling sections
        support_summary: The write-up describes the four-model ensemble, its inputs, the release-226/229 temporal validation, and the 35-prediction average.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Both placements match the leaderboard API rows 5 and 6 (AyPy 0.43468, Stefan Stefanov 0.43424).
    limitations: Neither write-up publishes numeric scores; structured records for them are deferred follow-up work, and the sixth-place repository was not inspected.
  - id: final-scores-01
    statement: >-
      The official leaderboard API records the final standings: rank 1 GOAlpha 0.52430, rank 2
      protein_team 0.48731, rank 3 yuanllo153 0.44640, rank 4 FrOzen777 0.43883, rank 5 AyPy
      0.43468, rank 6 Stefan Stefanov 0.43424 (all gold, prize-eligible), and rank 41 Syed
      Muhammad Aun Abbas 0.39632 (silver). The rendered leaderboard page corroborates rows 7–49
      and the rank-41 row but omits rows 1–6, so the top six rows come from the API; the
      first-, third-, and fourth-place write-ups self-report scores identical to their API rows.
    kind: source-reported
    evidence:
      - source_id: source-cafa6-leaderboard-api
        locator: publicLeaderboard rows 1–6 and 41 with team names and displayScores
        support_summary: The API returns the six top scores, the gold medals and inTheMoney flags for the top six, and the rank-41 silver row.
      - source_id: source-cafa6-official-leaderboard
        locator: rendered rows 7–49, rank-41 row, completion banner
        support_summary: The rendered page shows the completed-competition banner and the same rank-41 team/score/write-up link; rows 1–6 are absent from the render.
      - source_id: source-cafa6-1st-writeup
        locator: A.1 header
        support_summary: The first-place write-up self-reports 0.52430 and first place.
      - source_id: source-cafa6-3rd-writeup
        locator: header block
        support_summary: The third-place write-up self-reports 0.44640 and third place.
      - source_id: source-cafa6-4th-writeup
        locator: A.1 header
        support_summary: The fourth-place write-up self-reports 0.43883 and fourth place.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Final verified standings of the closed competition (private release 2026-06-02).
    limitations: The metric aggregation per team is not decomposed in any inspected source; the top-6 rows have no rendered-page corroboration because the render omits them.
  - id: convergence-01
    statement: >-
      The documented top solutions converge on a common backbone — protein language model sequence
      embeddings (ESM2/ProtT5 family), homology or structure-based label transfer (BLAST/DIAMOND/
      FoldSeek kNN), GO hierarchy consistency enforced somewhere in the pipeline, and
      multi-source ensembling — while differing in the integrator (learning-to-rank, GCN stacker,
      NaN-aware weighted average, single multi-head network), the external evidence sources they
      add (literature, PPI networks, non-experimental GOA annotations, taxon lineage), and their
      training-data strategy (CAFA5 merge, curated-quality subsets, GOA release timing).
    kind: editorial-inference
    evidence:
      - source_id: source-cafa6-1st-writeup
        locator: A3 Summary; A7
        support_summary: Seven-component integration with sequence/structure/network/domain/literature evidence and LTR combination.
      - source_id: source-cafa6-2nd-writeup
        locator: Extensive models list; Stacking with GCN; GO Annotations
        support_summary: Py-Boost/logreg/NN base models with GCN stacking, articles and GOA evidence.
      - source_id: source-cafa6-3rd-writeup
        locator: Feature engineering; Model
        support_summary: ESM2+ProtT5 embeddings with Py-Boost/logreg/NN base models and GCN stacking plus GOA channel.
      - source_id: source-cafa6-4th-writeup
        locator: A.3; A.4
        support_summary: FoldSeek-KNN, Sprof-GO, Py-Boost, TRGO, GOA with ensemble strategies; ESM embeddings.
      - source_id: source-cafa6-41st-writeup
        locator: Overview; Multi-Source Ensembling
        support_summary: NN + BLAST + GOA ensemble with True Path Rule propagation.
      - source_id: source-cafa6-5th-writeup
        locator: Overview; kNN sections
        support_summary: Supervised Sets plus Foldseek/DIAMOND/PPI kNN with propagation post-processing.
      - source_id: source-cafa6-6th-writeup
        locator: Model Inputs; Ensembling
        support_summary: Sequence/structure/text embeddings with term-evidence encoders and seed-averaged ensembling.
    supports_claim_refs:
      - solution-cafa6-1st#approach-01
      - solution-cafa6-2nd#approach-01
      - solution-cafa6-3rd#architecture-01
      - solution-cafa6-4th#approach-01
      - solution-cafa6-41st#approach-01
    reproduction_ids: []
    conditions: Synthesis across the seven inspected write-ups of this one competition; every listed ingredient is attributed to a named team in the evidence.
    limitations: Convergence of presence is not convergence of measured value — no source isolates any ingredient's contribution, and the teams' validation protocols are not comparable.
  - id: lesson-lb-overfit-01
    statement: >-
      Public-leaderboard overfitting is a documented failure mode in this competition, consistent
      with the organizers' distribution-shift disclaimer: the fourth-place author tuned an ensemble
      to a 0.404 public score (25th) but states the award went to his weaker 0.335-public pure
      Py-Boost run because the ensemble overfit the public leaderboard and degraded private
      performance; the first-place authors independently report component-level public/private rank
      divergence (literature-based components strongest on public but decreasing on private,
      sequence/structure components improving on private) and cite it as a reason to integrate
      heterogeneous predictors rather than select one component.
    kind: editorial-inference
    evidence:
      - source_id: source-cafa6-4th-writeup
        locator: A.3 ensemble and submission paragraphs
        support_summary: The author reports the 0.404/25th ensemble peak, the two final submissions, the award to the 0.335 run, and the overfitting conclusion.
      - source_id: source-cafa6-1st-writeup
        locator: A6 Interesting findings
        support_summary: The authors report public/private component divergence and link it to their integration choice.
      - source_id: source-cafa6-official-overview
        locator: Leaderboard section
        support_summary: The organizers warn of expected distribution shift and describe the leaderboard as a rough indicator.
    supports_claim_refs:
      - solution-cafa6-4th#overfit-01
      - solution-cafa6-1st#divergence-01
    reproduction_ids: []
    conditions: Both accounts are author observations on this competition's 50% public split over a small non-representative protein sample; neither is a controlled ablation of ensemble-weight selection.
    limitations: The fourth-place write-up does not publish the two submissions' private scores separately, so the private degradation is the author's conclusion; the lesson does not establish how much ensemble tuning is safe under a representative public split.
  - id: lesson-hierarchy-01
    statement: >-
      Gene Ontology hierarchy consistency appears in some form in every documented top solution:
      OBO-consistent post-processing averaging term, max-propagated-children, and min-propagated-
      parents probabilities (second); the propagate flag and NaN uncertain-negative masking in the
      reproduced CAFA5 codebase (third); True Path Rule upward propagation (41st); max-propagation
      post-processing plus strict/relaxed propagation channels and the SPROF-GO Max Constraint
      Module folded into training (fifth); hierarchy-aware evaluation and consistent prediction
      handling (sixth, via the GO term-evidence design and release-based validation). The second
      place additionally notes the evaluation scores only experimentally found protein/ontology
      pairs, which motivated truncating stacker samples per ontology.
    kind: editorial-inference
    evidence:
      - source_id: source-cafa6-2nd-writeup
        locator: Postprocessing; Stacking with GCN train-sample paragraphs
        support_summary: The write-up states the three-way average post-processing and the ontology-truncation rationale tied to the scoring rule.
      - source_id: source-cafa6-3rd-writeup
        locator: Propagating Labels; Using NaN subsections
        support_summary: The write-up describes the propagate flag's score impact and the NaN uncertain-negative convention.
      - source_id: source-cafa6-41st-writeup
        locator: Hierarchical Post-Processing
        support_summary: The write-up states True Path Rule propagation and its noticeable improvement.
      - source_id: source-cafa6-5th-writeup
        locator: Common post-processing; MCM and MCLoss sections
        support_summary: The write-up describes max-propagation, propagation channels, and the in-forward MCM constraint with asymmetric training/inference descendant sets.
      - source_id: source-cafa6-6th-writeup
        locator: Model Architecture; Training
        support_summary: The write-up describes term-evidence encoders and hierarchy-related evaluation handling via the CAFA metric implementation.
    supports_claim_refs:
      - solution-cafa6-2nd#postprocess-01
      - solution-cafa6-3rd#propagation-01
      - solution-cafa6-41st#hierarchy-01
    reproduction_ids: []
    conditions: Presence-based synthesis across write-ups; each team's enforcement point differs (training loss, inference channels, post-processing, or target construction).
    limitations: No source measures an isolated gain for hierarchy enforcement; the fourth-place write-up does not describe hierarchy handling beyond Py-Boost's inherited pipeline, so "every" refers to the six write-ups with explicit hierarchy content (1st, 2nd, 3rd, 5th, 6th, 41st) plus the metric's own propagation rule.
  - id: lesson-quality-01
    statement: >-
      Annotation quality and currency outweigh raw data volume in the documented accounts: the
      fourth-place author reports expanded SwissProt/TrEMBL datasets (550k and 1.88M sequences,
      heavy in electronic annotations) performing nearly identically or slightly worse on the
      public leaderboard than curated experimentally verified sets (~80k competition set, 150k
      verified subset), concluding "data quality outweighs data quantity"; the second-place team
      frames the CAFA5-rollback as "not definitely a good idea from the performance point of view
      but something worth testing"; the sixth-place team develops on GOA release 226 and submits on
      release 229 with temporal validation simulating future annotations.
    kind: editorial-inference
    evidence:
      - source_id: source-cafa6-4th-writeup
        locator: A.5; A.6 "Data Quality vs. Quantity"
        support_summary: The write-up lists the four dataset schemes and states the quality-over-quantity conclusion.
      - source_id: source-cafa6-2nd-writeup
        locator: Solution overview
        support_summary: The authors describe the CAFA5/CAFA6 overlap and their hedged evaluation of the rollback idea.
      - source_id: source-cafa6-6th-writeup
        locator: Training section
        support_summary: The write-up describes release-226 development with release-229 validation and the temporal-validation rationale.
    supports_claim_refs:
      - solution-cafa6-4th#data-quality-01
      - solution-cafa6-2nd#approach-01
    reproduction_ids: []
    conditions: Synthesis of author reports on annotation-currency-sensitive bioinformatics data; "nearly identical" and "slight drops" are qualitative.
    limitations: No numeric comparison table is published for any of the dataset schemes; the lesson does not transfer to domains where volume is the binding constraint.
  - id: lesson-open-lineage-01
    statement: >-
      The CAFA5 open-sourced top solutions form a documented lineage into the CAFA6 podium: third
      place is largely a reproduction of the CAFA5 second-place codebase; fourth place adapts the
      CAFA5 runner-up team's open-source Py-Boost framework and references the CAFA5 first-place
      FoldSeek-KNN approach; fifth place reuses the CAFA5 second-place PyBoost hyperparameters
      verbatim, the CAFA5 third-place non-experimental-annotation module, and the SPROF-GO
      paper's MCM/MCLoss; sixth place cites the CAFA5 third-place term-evidence idea; and the
      second-place team's own CAFA5 solution is documented academically in the ProtBoost paper
      (arXiv 2412.04529, Chervov/Vakhrushev/Fironov/Martignetti). The CAFA6 second-place team is
      the CAFA5 second-place team.
    kind: editorial-inference
    evidence:
      - source_id: source-cafa6-3rd-writeup
        locator: Background; Acknowledgement
        support_summary: The author states the reproduction of the U900 CAFA5-2nd codebase and thanks its authors.
      - source_id: source-cafa6-4th-writeup
        locator: A.3; A.10 references [1], [4]
        support_summary: The author references the CAFA5 1st-place FoldSeek-KNN solution and the CAFA5 2nd-place Py-Boost open-source framework.
      - source_id: source-cafa6-5th-writeup
        locator: MCM-NN; PyBoost sections
        support_summary: The author cites the CAFA5 3rd-place NEA module, the SPROF-GO paper, and verbatim reuse of CAFA5 2nd-place PyBoost hyperparameters.
      - source_id: source-cafa6-6th-writeup
        locator: Model Architecture; References
        support_summary: The write-up cites the CAFA5 3rd-place term-evidence idea.
      - source_id: source-cafa6-2nd-writeup
        locator: Solution overview; Source code
        support_summary: The team links their CAFA5 codebase and their CAFA6 repository.
      - source_id: source-cafa6-protboost-paper
        locator: abstract
        support_summary: The ProtBoost paper is the CAFA5 top-2 team's academic account of the Py-Boost + GCN solution, with the same project's code link.
      - source_id: source-cafa6-cafa5-code
        locator: repository metadata and README
        support_summary: The CAFA5 second-place codebase is public (Apache-2.0) and documented, the codebase the lineage flows through.
    supports_claim_refs:
      - solution-cafa6-3rd#reproduction-01
      - solution-cafa6-2nd#approach-01
    reproduction_ids: []
    conditions: Author-stated lineage across two competitions; the ProtBoost paper documents CAFA5 results, not CAFA6, and only its abstract was inspected.
    limitations: Lineage is attribution, not measured transfer — no source quantifies how much of a CAFA6 score comes from reused CAFA5 work; the paper-author-to-Kaggle-username mapping is not established in the inspected sources.
  - id: gaps-01
    statement: >-
      Remaining gaps: no solution has been reproduced and no code was executed; the rendered
      leaderboard page omits rows 1–6 (the API covers them); the fifth- and sixth-place write-ups
      are inspected but not elevated to structured solution records; the second- and third-place
      repositories were verified at metadata/README level only; the community datasets and notebooks
      linked by the 41st-place write-up were not fetched; the official pages do not publish the
      final test-set composition, the leaderboard sample size, or any team's per-subontology or
      per-knowledge-type score decomposition; and the participation counts differ across sources
      (2,259 metadata teams vs 2,177 leaderboard entries vs 2,172 ranked rows).
    kind: editorial-inference
    evidence:
      - source_id: source-cafa6-official-leaderboard
        locator: rendered rows 7–49 and footer
        support_summary: The render starts at rank 7 and ends with "50 - 2177", omitting the top six rows.
      - source_id: source-cafa6-leaderboard-api
        locator: teams list and ranked-row count
        support_summary: The API returns 2,177 entries / 2,172 ranked rows against the metadata's 2,259 totalTeams.
      - source_id: source-cafa6-41st-writeup
        locator: Sources section
        support_summary: The write-up links three community resources that were not fetched for this guide.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Gaps as of the 2026-12-08 inspection; all write-ups and official pages were readable through the rendering proxy or direct API.
    limitations: A gap list is not a rejection of the sources; each item names what a future review would need to inspect.
learning_card:
  outcome: >-
    Compare documented top solutions for prospective Gene Ontology prediction — a seven-component
    learning-to-rank framework, a Py-Boost/GCN stacker extended from CAFA5, a reproduction of the
    CAFA5 second-place codebase, and a five-method ensemble whose public-LB overfitting sent the
    prize to its weaker pure Py-Boost run — and explain how GO hierarchy consistency and
    annotation curation shaped the final standings.
  prerequisites:
    - Understand multilabel classification with a hierarchical label structure like the Gene Ontology.
    - Be comfortable with protein sequence data and pretrained embeddings (e.g., ESM2/ProtT5), or ready to learn them.
  actual_data_access:
    instructions: >-
      For actual-data work, obtain authorized training sequences, GO term labels, taxonomy,
      information-accretion weights, and the ontology file from the official data page; sign-in
      and rule acceptance may be required, and competition data is limited to non-commercial and
      academic research use. No executed project is published here.
    url: https://www.kaggle.com/competitions/cafa-6-protein-function-prediction/data
learning_goals:
  - Distinguish prospective-annotation evaluation from a static public/private split.
  - Compare learning-to-rank, GCN stacking, weighted averaging, and single multi-head networks as documented integrators.
  - Explain how GO hierarchy consistency is enforced in top solutions (propagation, True Path Rule, MCM).
  - Recognize public-leaderboard overfitting under an officially disclaimed distribution shift.
---

# CAFA 6 Protein Function Prediction

This Level 2 evidence map is for readers comparing documented approaches to prospective
multi-label protein function prediction — predicting Gene Ontology terms for proteins whose
experimental annotations accumulate after the submission deadline. Kaggle's CAFA 6 competition
(Research category, USD 50,000 across six prizes, deadline 2026-06-01) was scored with the
custom cafa6_metric_final weighted F-max metric. [claim:task-01] [claim:metric-01] [claim:closed-01]

## At a glance

The documented top solutions converge on protein language model embeddings plus homology/structure
label transfer plus GO hierarchy consistency plus multi-source ensembling, and diverge mainly in
their integrator and their external evidence sources. [claim:convergence-01] The first-place
GOAlpha system is a seven-component learning-to-rank framework from the CAFA-veteran ZhuLab at
Fudan; [claim:approach-1st-01] the second-place protein_team pipeline is the CAFA5 second-place
team's Py-Boost/GCN stacker rolled forward with articles TF-IDF as its key update
[claim:approach-2nd-01] — the third place is a candid reproduction of that same CAFA5 codebase by
an undergraduate who rose from the 300s; [claim:approach-3rd-01] and the fourth place is a
five-method ensemble whose public-leaderboard overfitting sent the prize to the author's weaker
pure Py-Boost run. [claim:approach-4th-01]

**Decision summary.** Two findings deserve attention before any modeling work: public-leaderboard
scores here were officially flagged as distribution-shifted rough indicators, and one top team
documented its ensemble overfitting that public leaderboard into a lost award
[claim:lesson-lb-overfit-01]. The open-source CAFA5 lineage is unusually strong — third, fourth,
fifth, and sixth places all build on published CAFA5 solutions or papers, and second place *is*
the CAFA5 second-place team. [claim:lesson-open-lineage-01]

**Coverage:** Level 2 / Evidence map. The official overview, data page, rules, leaderboard, both
competition API endpoints, seven independently authored write-ups (ranks 1, 2, 3, 4, 5, 6, 41),
the ProtBoost paper, two solution repositories, the CAFA5 lineage repository, and the curated
discovery index are registered. Five solution records cover ranks 1, 2, 3, 4, and 41; ranks 5 and
6 are inspected write-ups without structured records in this guide. [claim:also-documented-01]
No system has been reproduced. Official ranks 1–6 come from the leaderboard API because the
rendered leaderboard page omits rows 1–6. [claim:final-scores-01] All sources were inspected on
2026-12-08 through the r.jina.ai rendering proxy or direct API/curl; render-state details are
recorded in the source records and below.

## Problem, data, and evaluation

The task was to predict Gene Ontology terms in the three subontologies — Molecular Function (MF),
Biological Process (BP), and Cellular Component (CC) — for proteins in a provided test superset.
CAFA 6 was a prospective ("future data") competition: the scored test sets are test-superset
proteins that accumulated experimental annotations between the 2026-06-01 deadline and evaluation,
one test set per subontology, with final leaderboard scores calculated after the curation phase.
[claim:task-01] The training set contains proteins with at least one experimentally determined GO
term, drawn from the UniProtKB release of 18 June 2025 (Swiss-Prot 2025_03), covering eukaryotes
plus 13 bacteria and 1 archaea; the data page stresses that the absence of an annotation does not
mean absence of function. [claim:data-01]

Evaluation used cafa6_metric_final (maximize): the maximum F1-measure from
information-accretion (IA)-weighted precision and recall on each subontology test set, per Jiang
et al. (2016) full evaluation mode; the three subontology maxima are arithmetically averaged, and
the no-knowledge, limited-knowledge, and partial-knowledge target subtypes are averaged again into
the final score, with organizer-provided ia(f) weights from IA.tsv and the official
CAFA-evaluator-PK evaluation code. [claim:metric-01] Submissions were headerless tab-separated
protein/GO-term/score triples with scores in (0, 1.000], a 1,500-term-per-target cap across
subontologies, automatic recursive max-propagation of unpropagated predictions to ontology roots,
exclusion of invalid GO terms, and zero-filling for unlisted proteins; an optional free-text task
was unscored during the competition. [claim:submission-01]

The public leaderboard covered approximately 50% of the test data over a relatively small
selection of non-public proteins from the test superset; the organizers stated that distribution
shift between the leaderboard sample and the final evaluation sample is expected and that the
leaderboard should be used only as a rough indicator. [claim:leaderboard-split-01] The private
leaderboard was released 2026-06-02, after the deadline. [claim:closed-01]

## Rules and participation

The rules offered USD 50,000 across six prizes ($15,000/$10,000/$8,000/$7,000/$5,000/$5,000),
named Iowa State University of Science and Technology as sponsor and CAFABio as the hosting
organization, capped teams at five with five submissions per day and up to two final submissions,
limited Competition Data to non-commercial and academic research use, permitted external data
under a "reasonably accessible to all / minimal cost" Reasonableness Standard, set an MIT
open-source winner license, determined potential winners solely by private-leaderboard ranking,
and required winning solutions to be version-controlled and archived (e.g., on Zenodo).
[claim:prizes-rules-01] These are historical contest terms, not legal advice; the data-use terms
matter to any reader planning an experiment on this data.

Participation counts are recorded as returned and not reconciled: the competition API reports
2,259 teams (with an explicit override flag), 2,538 competitors, 9,108 joined users, and 3,747
submissions; the leaderboard service returns 2,177 team entries of which 2,172 carry ranks; the
rendered page ends with "50 - 2177". [claim:participation-01]

## Approaches

**First place — GOAlpha (Hancheng Liu, Tianyang Huang, Huiying Yan, ZhuLab, Fudan University).**
A learning-to-rank framework integrating seven components — BLAST-KNN, Net-KNN (PPI neighbors),
FoldSeek-KNN (structure), SVM-ESM2 (per-term SVMs on ESM2 representations), LR-InterPro (logistic
regression over 118,677-dimensional InterProScan binary features), GOXML and GORetriever
(literature-based) — plus GO term frequency and a 21-dimensional species encoding, combined by
XGBoost Learning-to-Rank. Validation used 1,000 experimentally annotated proteins sampled to mimic
the test-set species distribution, excluded from training. [claim:approach-1st-01]

**Second place — protein_team (the CAFA5 second-place group: sergeifironov, btbpanda,
alexandervc).** The CAFA5 Py-Boost + logistic-regression + NN + GCN-stacker pipeline rolled
forward to CAFA6 with Train and Train+Old-train data variants (Old train = CAFA5 proteins absent
from Train, relabelled from current UniProt), a conditional-probability formulation over the GO
graph, 38 GOA electronic-annotation features (releases 226→228), and a PubMed articles TF-IDF
embedding — which the authors identify as the most important new update and flag as a minor
leakage risk (used in one PyBoost model only). The GCN stacker consumes 11 base predictors × 4
channels + 38 GOA features + 8-dim learned term embeddings (90 channels). Base models used 5-fold
CV; the stacker was fit on all data with public-LB reliance the authors call bad practice,
compensated by CAFA5 priors. [claim:approach-2nd-01]

**Third place — yuanllo153 (junior undergraduate).** Explicitly "largely a reproduction of the
results from the U 900 team's CAFA5-2nd codebase, with only some small modifications": ESM2-650M +
ProtT5 embeddings, a 145,382-protein training set merged with CAFA5, GCN stacking over
Py-Boost/logreg/nn-serg base predictions with GOA channels, and a 4-configuration TTA inference.
The author rose from roughly 300s to third place; his own documented work is the propagate-flag
observation (label propagation through the GO hierarchy significantly affects local scores) and
ESM-IF structural-embedding experiments that did not improve the system (feature expansion: CC
+0.0054, MF −0.0028; inference substitution: overall local CAFA score 0.5733 → 0.5705).
[claim:approach-3rd-01]

**Fourth place — FrOzen777 (Wenbo Dai, individual entry).** Five methods — FoldSeek-KNN (public
0.233), Sprof-GO (0.248), an adapted Py-Boost framework from the CAFA5 runner-up team
(0.295–0.335; ESM2-650M replaced with ESM3-3B; 150,000+ training sequences), the self-developed
TRGO attention model (0.308–0.334), and forum-shared GOA predictions — combined through five
ensemble strategies (max/min/median/mean/learned weights) tuned to a 0.404 public score (25th).
The awarded submission was the 0.335-public pure Py-Boost run: the author concludes the ensemble
overfit the public leaderboard and degraded private performance. His findings also include data
quality outweighing quantity (550k/1.88M expanded datasets nearly identical or slightly worse than
curated sets), frequency-threshold label filtering boosting public scores, and only
frequency-based loss weighting helping among three designs; standalone TRGO with ESM2-3B reached
85–90% of full-ensemble performance. [claim:approach-4th-01]

**41st place — Syed Muhammad Aun Abbas (first silver medal).** A shared-backbone Conv1D network
with BP/MF/CC heads over ESM2 + learned taxon embeddings, trained with IA-weighted BCE
(min-max-normalized to 0.5–1.0) plus per-aspect positive class weights, validated on a single
train–test split with Micro-F1, post-processed with GO True Path Rule propagation, and blended by
weighted averaging with BLAST annotation transfer and GOA-propagation predictions. He reports
hierarchical post-processing and multi-source integration as the largest gains (GOA the biggest
external boost, then BLAST), ESM2-3B best among 650M/3B/15B/ProtT5, MF easiest and BP hardest,
and tree-based alternatives underperforming on validation. [claim:approach-41st-01]

**Also documented (ranks 5 and 6; inspected, not structured in this guide).** AyPy (fifth) built a
NaN-aware weighted ensemble of three supervised feature Sets — each an internal MCM-NN (0.4) +
logistic regression (0.3) + PyBoost (0.3) mix, with MedCPT PubMed embeddings in one Set — plus
Foldseek/DIAMOND/PPI kNN label transfer (0.16 each), validated with a custom
MultilabelStratifiedGroupKFold that groups identical sequences and deals rare labels first; the
MCM-NN folds the SPROF-GO Max Constraint Module into training. Stefan Stefanov (sixth) trained
four heterogeneous-input neural models (ESM2-3B; ProstT5 sequence and 3Di-structure embeddings;
PubMedBERT text; term-evidence Conv1D/transformer encoders; taxon-lineage transformers) with
temporal validation across GOA releases 226 (development) and 229 (submission), and averaged 35
seed/augmentation predictions. [claim:also-documented-01]

**Evidence labels.** Source-reported means the statement is attributed to an inspected author or
official source; editorial-inference means this guide's synthesis; reproduced means this project
executed the claim. No CAFA 6 claim in this guide is reproduced — no code was inspected beyond
repository metadata/READMEs and no run was made.

## Validation strategy

The validation accounts are heterogeneous and mostly non-numeric; no shared validation benchmark
can be reconstructed across teams.

- First place: a 1,000-protein species-matched benchmark excluded from training, used for model
  selection; no numbers published.
- Second place: simple 5-fold CV for base models (the authors could not build a better scheme);
  the stacker fit on 100% of the data with public-LB reliance — openly labeled bad practice and
  compensated by CAFA5 priors and stochastic weighted averaging.
- Third place: the reproduced CAFA5 codebase's 5-fold out-of-fold predictions for GCN training,
  with changes checked on a local test set; the propagate flag's impact reported qualitatively;
  per-subontology local validation scores published (BP 0.3980, MF 0.7122, CC 0.6098).
- Fourth place: 5-fold CV on the latest annotation data for TRGO with frequency-weighted loss;
  feature-backbone and threshold choices made through multiple public-leaderboard validation runs.
- 41st place: a single train–test split with Micro-F1; hyperparameters and ensemble weights
  selected on it; the author lists robust cross-validation as future work.
- Fifth place: MultilabelStratifiedGroupKFold (5 splits) grouping identical sequences with
  rare-class-first fold assignment; a ~4×-sped-up fork of the official evaluator accelerated local
  scoring.
- Sixth place: temporal validation — develop on GOA release 226, validate on release 229 —
  explicitly simulating prediction of future annotations across the three knowledge subtypes.

The sixth-place temporal-validation design is the only protocol that directly mirrors the
competition's prospective structure; the second and fourth places leaned on the public leaderboard
the organizers had just disclaimed as shift-prone. [claim:leaderboard-split-01] This is an
editorial observation about protocol shape, not a measured ranking of protocols.

## Top-solution comparison

Compare the documented architecture and validation choices below; scores come from the official
leaderboard API, not from the write-ups (the rendered page omits rows 1–6). [claim:final-scores-01]

| Dimension | [First place](#solution-solution-cafa6-1st-title) GOAlpha | [Second place](#solution-solution-cafa6-2nd-title) protein_team | [Third place](#solution-solution-cafa6-3rd-title) yuanllo153 | [Fourth place](#solution-solution-cafa6-4th-title) FrOzen777 | [41st place](#solution-solution-cafa6-41st-title) Syed Muhammad Aun Abbas |
| --- | --- | --- | --- | --- | --- |
| Backbone | 7 components: BLAST/Net/FoldSeek-KNN, SVM-ESM2, LR-InterPro, GOXML, GORetriever | Py-Boost GBDT + logreg + NN base models | Reproduced CAFA5 codebase: Py-Boost + logreg + nn-serg | FoldSeek-KNN, Sprof-GO, Py-Boost, TRGO, GOA | Shared-backbone Conv1D, tri-head |
| Integrator | XGBoost Learning-to-Rank (+ species/frequency features) | GCN stacker (90 channels, per-ontology) | GCN stacker (21 channels) + 4-config TTA | max/min/median/mean/learned-weight ensemble | Weighted average: NN + BLAST + GOA |
| External evidence | PPI, InterPro domains, literature, AlphaFold structures | PubMed articles TF-IDF, GOA electronic annotations (226→228) | GOA channel (via codebase) | GOA forum predictions, AFDB structures | BLAST homology, GOA propagation |
| Validation | 1,000-protein species-matched benchmark | 5-fold CV (base) + public-LB stacker fit | Local test set; codebase 5-fold OOF | 5-fold CV (TRGO) + public-LB selection | Single train–test split, Micro-F1 |
| Hierarchy handling | not described in inspected text | OBO-consistent post-processing; conditional scheme | propagate flag + NaN masking | inherited from Py-Boost pipeline | True Path Rule propagation |
| Final score (official) | 0.52430 | 0.48731 | 0.44640 | 0.43883 | 0.39632 (rank 41) |
| Code | none linked | CAFA6-updates (Apache-2.0; README inspected) | renamed fork of CAFA5 repo (metadata verified) | none linked; cites CAFA5 Py-Boost | none linked; community resources cited |
| Unsuccessful attempts | none documented | embedding fine-tuning unhelpful; SVD features limited | ESM-IF experiments negative; wasted encoding GPU rental | ensemble public-LB overfitting; domain features worse; IA/confidence losses impaired; expanded datasets slightly worse | complex architectures; tree-based models |
| Rank verification | API row 1 + write-up match | API row 2 (write-up URL linked by API) | API row 3 + write-up match | API row 4 + write-up match | API row 41 + rendered row 41 + title |

The approaches agree that sequence-based protein language model embeddings are the robust core and
that GO hierarchy consistency must be enforced somewhere; they differ on how much external
evidence to add, whether to stack (LTR/GCN) or average, and how much to trust the public
leaderboard. [claim:convergence-01] The simplest documented pole among the recorded five is the
41st-place single network plus propagation plus a three-source average; the sources do not isolate
why simpler integrations stopped at 0.39632 versus the top's 0.52430.

## Decisive techniques and evidence

**Protein language model embeddings (all documented teams; present, not isolated).** ESM2
(650M/3B variants), ProtT5, and ProstT5 embeddings appear in every inspected solution; the
fourth-place author selected ESM2-3B after public-LB validation runs, the 41st-place author found
ESM2-3B best among 650M/3B/15B/ProtT5, and the first-place authors call PLM-based methods the most
robust standalone performers. No source isolates an embedding choice's measured contribution.
[claim:convergence-01]

**Homology/structure label transfer (first, fourth, fifth, 41st; present, not isolated).**
BLAST/DIAMOND/FoldSeek kNN label transfer recurs across ranks 1, 4, 5, and 41; the first-place
authors estimate homology + PLM recover a substantial fraction of final performance. The third
place's mentor-quote discussion (sequence → structure → function) and its negative ESM-IF results
complicate a simple "structure helps" reading. [claim:convergence-01]

**GO hierarchy consistency (six of seven write-ups; present, not isolated).** Max-propagation
post-processing, True Path Rule propagation, strict/relaxed propagation channels, the SPROF-GO MCM
in-forward constraint, and the propagate flag/NaN masking all appear in the inspected write-ups;
the second place ties ontology truncation to the scoring rule (only experimentally found
protein/ontology pairs are scored). No source measures an isolated gain. [claim:lesson-hierarchy-01]

**Public-leaderboard behavior (fourth, first; documented, not isolated).** The fourth-place
ensemble's 0.404-public peak versus the awarded 0.335-public Py-Boost run is the clearest
documented overfitting event; the first-place team's public/private component divergence
independently corroborates leaderboard unreliability on this competition's small-selection public
split. [claim:lesson-lb-overfit-01]

**Data curation and annotation currency (fourth, second, sixth; documented, not isolated).**
Quality-over-quantity (fourth), the hedged CAFA5 rollback (second), and release-226-development/
release-229-submission temporal validation (sixth) all treat annotation currency as a first-class
variable. [claim:lesson-quality-01]

**Also present but unevaluated in isolation:** taxon one-hot/lineage features (second, fifth,
sixth, 41st), MedCPT/PubMedBERT literature embeddings (fifth, sixth), PPI kNN (fifth, first),
Mixup/EMA/label smoothing (fifth), data augmentation dropping evidence terms/taxons/features
(sixth), and score truncation/thresholding post-processing (fifth). The sources do not measure
their individual contributions.

## Bounded lesson

The safest bounded takeaway is methodological: in a prospective-annotation competition with an
officially disclaimed public leaderboard, the documented top solutions invested in heterogeneous
evidence integration and hierarchy consistency rather than in squeezing the public leaderboard,
and the one team that tuned hardest against it (fourth place) reports that the tuned ensemble lost
to its own simpler run. [claim:lesson-lb-overfit-01] This is a placement-and-account pattern from
one competition, not a measured preference; the first- and second-place teams still used the public
leaderboard heavily (fourth's feature selection; second's stacker fit), so "ignore the public LB"
is not what the sources say.

## Suggested first experiment

**Editorial inference — proposed, not measured.** On data the reader is authorized to use (note
the competition-data terms: non-commercial and academic research use only), establish two baselines
on a species-matched holdout carved from the training set: (a) homology-only label transfer
(BLAST/DIAMOND kNN with information-content weighting), and (b) a PLM-embedding linear or boosting
classifier over frequent GO terms with IA-weighted loss. Then add one controlled change — GO
max-propagation post-processing — and measure it per subontology with the official
CAFA-evaluator-PK code. Stopping criterion: if propagation does not measurably help on the
holdout, do not invest in stackers; the write-ups give no budget or expected-gain figures, and the
fourth-place runtime section (weeks of structure prediction on 3× RTX 5090) shows how far the
top systems' full pipelines are from a small-budget start. [claim:lesson-lb-overfit-01]
[claim:convergence-01]

## Gaps

No reproduction was performed; no code was executed. [claim:gaps-01] The rendered leaderboard page
omits rows 1–6, so top-six ranks and scores rest on the leaderboard API (whose rank-1 row matches
the first-place write-up's self-reported score). [claim:final-scores-01] The fifth- and sixth-place
write-ups are inspected but not elevated to structured solution records; their repositories and
datasets were not inspected. [claim:also-documented-01] The second- and third-place repositories
were verified at metadata/README level only. The community datasets and notebooks linked by the
41st-place write-up were not fetched. The official pages do not publish the final test-set
composition, the leaderboard sample size, or any team's per-subontology or per-knowledge-type score
decomposition; participation counts differ across sources (2,259 metadata teams vs 2,177
leaderboard entries vs 2,172 ranked rows). [claim:participation-01] [claim:gaps-01]

## Unsuccessful approaches

The unsuccessful attempts below are as the reviewed authors reported them; none of them is a
controlled ablation.

The fourth-place author reports the tuned ensemble overfitting the public leaderboard (0.404 public,
25th) with private degradation per his conclusion, domain-based structural features slightly worse
than pure sequence features, Information Accretion weighting and confidence-adjustment losses
impairing performance, expanded 550k/1.88M datasets giving slight public-score drops, and long
sequences excluded from FoldSeek-KNN for compute reasons. [View the fourth-place solution record](#solution-solution-cafa6-4th-title)

The third-place author reports ESM-IF embeddings not working, the IF feature expansion hurting MF
(−0.0028) while helping CC (+0.0054), the IF inference substitution dropping the overall local CAFA
score (0.5733 → 0.5705), a wasted GPU rental for embeddings later found already shared, and no
improvement beyond the reproduced original solution from his own ideas. [View the third-place
solution record](#solution-solution-cafa6-3rd-title)

The second-place team reports fine-tuning the pretrained PLMs was not helpful and the
cross-ontology SVD features had "quite limited" effect. [View the second-place solution record](#solution-solution-cafa6-2nd-title)

The 41st-place author reports complex architectural variations giving marginal or inconsistent
gains and tree-based predictors underperforming the neural architecture on validation. [View the
41st-place solution record](#solution-solution-cafa6-41st-title)

The first-place write-up documents no unsuccessful attempts; its account describes design choices
and component comparisons rather than failed experiments. This does not mean no experiments failed.

## Compute and reproduction

Compute documentation is asymmetric. The fourth-place write-up gives the most complete profile:
structure prediction for 220,000 test + 550,000 training sequences took 1–2 weeks; feature
extraction took 1–2 days on three RTX 5090 GPUs; training on the 80,000-sequence dataset took
2–3 hours with three GPUs parallel over BP/CC/MF; ensemble and inference completed within dozens
of minutes. The second-place repository README documents an 8× Tesla A100 48GB / 48-CPU / 1TB RAM
training setup (lower hardware possible but much slower, ≥1 NVIDIA GPU required), and the write-up
reports a single V100 32GB fitting 4.5k-output Py-Boost in ~2 hours per fold. The first-place
authors give only qualitative figures (component training under one day on "modern GPU servers",
inference within one day, LTR integration a few hours). The third- and 41st-place write-ups give
no hardware or runtime figures. [claim:convergence-01]

Code availability: the second-place solution is open source (Apache-2.0, CAFA6-updates; README
inspected, code not executed); the third-place code is public at the renamed repository
(CAFA6-protein-function-prediction-3rd-place, cafa6-adapt branch; metadata verified only); the
first- and 41st-place write-ups link no own code; the fourth place cites the CAFA5 Py-Boost
framework without linking own code. No reproduction receipt exists for any solution.

## Transferable lessons and limits

**What could transfer.** For a new multi-label hierarchical prediction task with a prospective or
shifted evaluation sample, four documented hypotheses carry over: (a) enforce ontology/hierarchy
consistency early — propagation or an in-forward constraint appears in every documented top
solution; [claim:lesson-hierarchy-01] (b) treat a disclaimed public leaderboard as a rough signal
only, and validate against a benchmark that mimics the final evaluation's composition (the
first-place species-matched benchmark; the sixth-place release-based temporal validation);
[claim:lesson-lb-overfit-01] (c) prefer curated annotation quality over raw volume when electronic
annotations contaminate the pool; [claim:lesson-quality-01] and (d) check whether a prior edition's
open-sourced solutions can be reproduced as a strong baseline — here a faithful CAFA5 reproduction
reached third place from the 300s. [claim:lesson-open-lineage-01]

**When it does not transfer.** The public-LB overfitting pattern depends on this competition's
small-selection 50% public split; a representative public split may not produce the same
degradation. The CAFA5→CAFA6 lineage exploits a specific overlap (CAFA6 as an up-to-date labelled
subset of CAFA5). GOA/electronic-annotation features depend on external database currency and the
competition's external-data rules. The IA-weighted loss recipes are tied to organizer-provided
information-accretion weights and this metric. Single-competition evidence with non-comparable
validation protocols cannot establish causal gains for any transferred idea. [claim:gaps-01]

**A disconfirming experiment.** Build the propagation-vs-no-propagation comparison inside the
suggested first experiment: if hierarchy enforcement does not measurably help on a held-out split
of the target task, the "hierarchy consistency always pays" reading of these write-ups does not
transfer. This experiment is proposed, not measured.

**Differentiation from the rest of this library.** This is the project's first bioinformatics/
sequence guide; no published guide here covers multilabel hierarchical classification or
prospective-annotation evaluation. The closest documented cross-competition connection is internal
to CAFA: the CAFA5 lineage above, anchored by the ProtBoost paper and the second-place team's own
repository history — a documented transfer between competition editions, not an equivalence with
any other guide. [claim:lesson-open-lineage-01]

**Canonical practices.** Linked as related reading: [sparse-label metric alignment](/practices/sparse-label-metric-alignment/) and [submission checks](/practices/submission-checks/). The extraction, homology-transfer, and GO-consistency observations above remain single-competition findings whose evidence does not live inside those practices' registries.

## Sources, gaps, and corrections

The task design, metric, data inventory, submission format, rules, prizes, and lifecycle are linked
to Kaggle's official pages and both competition API endpoints. Ranks and final scores are
API-anchored (leaderboard service), with write-up self-reports matched where available and the
rendered page corroborating rows 7–49 and rank 41. Model descriptions, validation accounts,
unsuccessful attempts, and runtime profiles come from seven independent participant write-ups and
the ProtBoost paper (CAFA5, abstract only). [claim:task-01] [claim:metric-01] [claim:data-01]
[claim:submission-01] [claim:prizes-rules-01] [claim:closed-01] [claim:final-scores-01]
[claim:participation-01] [claim:approach-1st-01] [claim:approach-2nd-01] [claim:approach-3rd-01]
[claim:approach-4th-01] [claim:approach-41st-01] [claim:also-documented-01]

Readable links: official overview <https://www.kaggle.com/competitions/cafa-6-protein-function-prediction/overview>,
data page <https://www.kaggle.com/competitions/cafa-6-protein-function-prediction/data>, rules
<https://www.kaggle.com/competitions/cafa-6-protein-function-prediction/rules>, leaderboard
<https://www.kaggle.com/competitions/cafa-6-protein-function-prediction/leaderboard>, competition
API <https://www.kaggle.com/api/i/competitions.CompetitionService/GetCompetition?competitionId=116062>,
leaderboard API <https://www.kaggle.com/api/i/competitions.LeaderboardService/GetLeaderboard?competitionId=116062>,
first-place write-up <https://www.kaggle.com/competitions/cafa-6-protein-function-prediction/writeups/1st-place-solution-for-the-cafa-6-protein-function>,
second-place write-up <https://www.kaggle.com/competitions/cafa-6-protein-function-prediction/writeups/2nd-solution-of-cafa-6-py-boost-gcn-articles-da>,
third-place write-up <https://www.kaggle.com/competitions/cafa-6-protein-function-prediction/writeups/what-happened>,
fourth-place write-up <https://www.kaggle.com/competitions/cafa-6-protein-function-prediction/writeups/4st-place-solution-for-the-cafa-6-protein-function>,
fifth-place write-up <https://www.kaggle.com/competitions/cafa-6-protein-function-prediction/writeups/5th-place-solution>,
sixth-place write-up <https://www.kaggle.com/competitions/cafa-6-protein-function-prediction/writeups/6th-place-solution-for-the-cafa-6-protein-function>,
41st-place write-up <https://www.kaggle.com/competitions/cafa-6-protein-function-prediction/writeups/41st-place-solution-for-the-cafa-6-protein-functio>,
ProtBoost paper <https://arxiv.org/abs/2412.04529>, CAFA6 solution code
<https://github.com/btbpanda/CAFA6-updates>, third-place code
<https://github.com/yuanlao153/CAFA6-protein-function-prediction-3rd-place>, CAFA5 lineage code
<https://github.com/btbpanda/CAFA5-protein-function-prediction-2nd-place>, and the curated
discovery index <https://kaggle.farid.one/> (raw
<https://raw.githubusercontent.com/faridrashidi/kaggle-solutions/main/data/competitions.yml>).

**Render-state note (2026-12-08).** Kaggle pages were inspected through the r.jina.ai rendering
proxy with ~12s pacing: overview 13,764 bytes (full), data 7,276 bytes (full), rules 36,869 bytes
(full, single attempt), leaderboard 6,851 bytes on two identical attempts (rows 7–49 plus the
"50 - 2177" footer; rows 1–6 absent — recorded as a render gap, with the leaderboard API covering
the top six rows), first-place write-up 12,478 bytes (full), second place 18,408 bytes (full),
third place 22,854 bytes (full), fourth place 10,181 bytes (full — matches the 2026-12-08 audit
lead), fifth place 19,459 bytes (full), sixth place 9,938 bytes (full), 41st place 9,204 bytes
(full — verifies the audit lead). Both competition API endpoints and the three GitHub repositories
were fetched directly with curl/GitHub API (not via a rendering proxy); the leaderboard API
returned one transient HTTP 404 before a successful retry (1,527,942 bytes). The farid
competitions.yml index was fetched directly (959,290 bytes). The ProtBoost abstract page rendered
at 8,787 bytes. Reviewer: review-cafa6-243 subagent qwen4-35b-a3b; review date: 2026-12-09 (both recorded in the frontmatter). No material
correction is recorded.

## Unresolved questions

- Which proteins composed the final per-subontology test sets, and how large was the public
  leaderboard sample? The official pages do not publish either.
- What were the per-subontology and per-knowledge-type score decompositions of the top teams? No
  inspected source publishes them; the fourth place's local BP/MF/CC values and the third place's
  header values are the only decompositions anywhere in the reviewed sources.
- Can the fifth- and sixth-place solutions be elevated to structured solution records after their
  repositories (CAFA6-Solution and the AyPy components) are inspected?
- Did the organizers publish any post-competition analysis of the public/private divergence the
  first-place team documented, or of the leaderboard sample's composition?
- What is the relationship between the 2,259 metadata team count (override flag), the 2,177
  leaderboard entries, and the 2,172 ranked rows?