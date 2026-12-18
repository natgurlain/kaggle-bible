---
# Competition guide — see templates/competition.md and docs/content-model.md.
# Drafted 2026-12-08; published after exact-head independent review per
# docs/editorial-workflow.md, with reviewer identity and date recorded in
# the frontmatter below.
schema_version: 1
id: competition-deep-past-initiative-machine-translation
slug: deep-past-initiative-machine-translation
status: published
title: Deep Past Challenge - Translate Akkadian to English
summary: >-
  A Level 2 evidence map of the two fully inspected top solutions for translating Old Assyrian
  Akkadian cuneiform into English: LLM-extracted OCR corpora feeding an 11-model ByT5-XL ensemble
  with weighted-MBR candidate selection (first place, Datatech Club), and cleaned Gemini-extracted
  data with four diverse ByT5-base FP32 models under source-grounded MBR (ninth place,
  Eleftheria14) — converging on data extraction and cleaning as the decisive lever and on
  MBR-family candidate selection, with the official rank-1 leaderboard row a recorded render gap.
short_summary: "Translating Akkadian cuneiform to English: LLM-extracted OCR corpora, ByT5 ensembles, and MBR decoding as the decisive levers."
reviewed_by: review-deeppast-237 subagent qwen4-35b-a3b
reviewed_at: '2026-12-09'
meta_kaggle_id: '121150'
kaggle_bible_completeness_level: 2
kaggle_bible_completeness_label: evidence-map
editorial_status: published
kaggle_slug: deep-past-initiative-machine-translation
competition_url: https://www.kaggle.com/competitions/deep-past-initiative-machine-translation
end_date: '2026-03-23'
coverage: reviewed
modalities:
  - text
tasks: []
dataset_characteristics:
  - small-labeled-set
  - distribution-shift
metrics:
  - id: dpi-bleu-chrfpp
    name: DPI BLEU / chrF++
    direction: maximize
    aggregation: >-
      Kaggle names the evaluation algorithm 'DPI BLEU / chrF++' (maximize, kernelId 104289443,
      state AVAILABLE). The official Evaluation section did not render through the inspected
      proxy, so the exact composition is not officially documented in the reviewed sources; the
      reviewed write-ups optimize BLEU/chrF-family composites (the ninth-place author's local
      'GeoMean'; the first-place authors' chrF++/BLEU MBR rewards), consistent with a BLEU and
      chrF++ combination but not confirming its precise form.
    source_id: source-deeppast-official-meta
solution_ids:
  - solution-deeppast-1st
  - solution-deeppast-9th
practice_ids:
  - practice-model-comparison
  - practice-experiment-receipts
source_ids:
  - source-deeppast-official-meta
  - source-deeppast-official-overview
  - source-deeppast-official-data
  - source-deeppast-official-rules
  - source-deeppast-official-leaderboard
  - source-deeppast-1st-writeup
  - source-deeppast-9th-writeup
  - source-deeppast-9th-code
  - source-deeppast-9th-notebook
  - source-deeppast-discovery-index
claims:
  - id: task-01
    statement: >-
      Deep Past Challenge - Translate Akkadian to English (Kaggle id 121150, enabled December
      2025, deadline March 2026) asked participants to translate Old Assyrian Akkadian cuneiform
      transliterations into English: train.csv provides about 1,500 document-level
      transliteration/translation pairs, while the test set scores about 4,000 sentence-level
      segments from roughly 400 unique documents; it is a Code Competition whose test.csv is
      dummy data replaced by the full test set at scoring time.
    kind: source-reported
    evidence:
      - source_id: source-deeppast-official-data
        locator: "Competition-data framing; File and Field Information (train.csv, test.csv); Code Competition note"
        support_summary: The data page describes the translation task, the ~1,500-pair training file, the ~4,000-sentence/~400-document test set with sentence-level alignment, and the dummy-test replacement behavior.
      - source_id: source-deeppast-official-meta
        locator: "id, title, dateEnabled, deadline JSON fields"
        support_summary: The API records the competition id, title, and lifecycle dates.
      - source_id: source-deeppast-9th-writeup
        locator: "Context section"
        support_summary: The author frames the task as translating 4,000-year-old Old Assyrian merchant letters — debt records, trade disputes, and family correspondence.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Historical competition framing; the sentence/document counts are as stated on the official data page.
    limitations: Does not establish any solution's validation recipe or reproducibility.
  - id: metric-01
    statement: >-
      Submissions were evaluated on the algorithm Kaggle names 'DPI BLEU / chrF++' (maximize,
      kernelId 104289443, state AVAILABLE). The official Evaluation section did not render
      through the inspected proxy, so the metric's exact composition is not officially documented
      in the reviewed sources; both reviewed write-ups optimize BLEU/chrF-family composites (the
      ninth-place author's local 'GeoMean'; the first-place authors' chrF++/BLEU MBR rewards),
      consistent with a BLEU and chrF++ combination but not confirming its precise form.
    kind: source-reported
    evidence:
      - source_id: source-deeppast-official-meta
        locator: "evaluationAlgorithm JSON fields (name, isMax, kernelId, state)"
        support_summary: The API names the evaluation algorithm 'DPI BLEU / chrF++' with maximize direction and kernelId 104289443.
      - source_id: source-deeppast-9th-writeup
        locator: "Inference & Ensemble length-penalty sweep; What Didn't Work sampling-MBR item"
        support_summary: The author reports local 'GeoMean' gains/losses as the working composite for BLEU/chrF-family scores.
      - source_id: source-deeppast-1st-writeup
        locator: "MBR section"
        support_summary: The authors combine chrF++, BLEU, Jaccard, and length rewards in weighted MBR selection.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Historical competition metric as recorded by the API on 2026-12-08.
    limitations: The formula text, aggregation weights, and tokenization details are not published in the inspected sources; the composite characterization is from participant usage, not official text.
  - id: closed-01
    statement: >-
      The competition was enabled 2025-12-16 and the API records the deadline as
      2026-03-23T23:59:00Z with the final leaderboard verified. The overview's Timeline section
      did not render through the inspected proxy, so entry and final-submission deadline dates
      are not documented in the inspected official sources.
    kind: source-reported
    evidence:
      - source_id: source-deeppast-official-meta
        locator: "dateEnabled, deadline, finalLeaderboardHasBeenVerified JSON fields"
        support_summary: The API records the 2025-12-16 enable date, the 2026-03-23 deadline, and the verified-final-leaderboard flag.
      - source_id: source-deeppast-official-overview
        locator: "Render-state note (Timeline section absent)"
        support_summary: The rendered overview carried only the dataset-instructions block; the Timeline section did not render.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Official lifecycle records as of 2026-12-08.
    limitations: A completed, verified leaderboard is not a future-time generalization test.
  - id: split-01
    statement: >-
      The Kaggle competition API records leaderboardPercentage 34 — a 34% public leaderboard
      share and approximately 66% private — and numScoredSubmissions 2 (up to two final
      submissions for judging); the rendered leaderboard page carries no split-label line.
    kind: source-reported
    evidence:
      - source_id: source-deeppast-official-meta
        locator: "leaderboardPercentage and numScoredSubmissions JSON fields"
        support_summary: The API records the 34% leaderboard percentage and two scored submissions.
      - source_id: source-deeppast-official-rules
        locator: "Submission Limits section"
        support_summary: The rules allow up to two final submissions for judging.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Historical scoring structure as recorded by the API.
    limitations: The rendered leaderboard page does not restate the split; the private-share inference (66%) follows from the API field.
  - id: data-01
    statement: >-
      The data page lists train.csv (~1,500 transliterations with oare_id/transliteration/
      translation), test.csv (~4,000 sentences from about 400 unique documents, sentence-level
      alignment versus document-level training alignment, with str-type line numbers),
      sample_submission.csv, and supplemental files: published_texts.csv (~8,000 transliterations
      with OARE/CDLI/museum metadata), publications.csv (about 880 OCR'd scholarly publications
      with a has_akkadian page flag), bibliography.csv, OA_Lexicon_eBL.csv, eBL_Dictionary.csv,
      and resources.csv. The overview's dataset-instructions block documents the formatting
      conventions: capitalization encodes proper nouns versus Sumerian logograms, curly-bracket
      determinatives, <gap>/<big_gap> break markers, and a CDLI/ORACC/Unicode character table
      noting training data carries Ḫ ḫ while test data has only H h.
    kind: source-reported
    evidence:
      - source_id: source-deeppast-official-data
        locator: "File and Field Information; Supplemental Data sections"
        support_summary: The data page lists each file with its columns and approximate sizes as described above.
      - source_id: source-deeppast-official-overview
        locator: "Dataset-instructions block (the only section that rendered)"
        support_summary: The rendered overview block describes the transliteration/translation formatting challenges, remove/replace suggestions, the character table, and the determinatives list.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Official Data tab and Dataset Instructions re-inspected 2026-12-08 through a rendering proxy; the files were not downloaded.
    limitations: The page does not state exact row counts beyond the approximations above.
  - id: data-issues-01
    statement: >-
      Both reviewed write-ups describe early-competition data problems: the first-place authors
      acknowledge 'significant data issues that caused a lot of confusion' in the early stages,
      resolved by host staff for the most critical problems; the ninth-place author reports the
      host's pre-labelled has_akkadian page flag 'wasn't always reliable,' requiring additional
      scanning for Akkadian content on unlabelled pages. No official resolution thread was
      inspected.
    kind: source-reported
    evidence:
      - source_id: source-deeppast-1st-writeup
        locator: "Acknowledgments section"
        support_summary: The authors credit host staff (Adam Anderson) with resolving the most critical early data issues.
      - source_id: source-deeppast-9th-writeup
        locator: "Data section, has_akkadian flag paragraph"
        support_summary: The author describes the unreliable has_akkadian flag and the extra scanning it required.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Author accounts re-inspected 2026-12-08; no official announcement was inspected.
    limitations: The nature and extent of the early data issues are not documented in the inspected official sources; no official resolution is recorded.
  - id: rules-01
    statement: >-
      The rules capped teams at five, allowed five submissions per day and up to two final
      submissions for judging, required External Data to be publicly available and equally
      accessible at no cost or to meet the Reasonableness Standard, permitted automated
      machine-learning tools subject to license obligations, and set a CC-BY 4.0 open-source
      winner license for the winning submission and its source code.
    kind: source-reported
    evidence:
      - source_id: source-deeppast-official-rules
        locator: "Team Limits; Submission Limits; External Data and Tools; AMLT; Winner License sections"
        support_summary: The rules state the team and submission limits, the external-data availability or Reasonableness requirement, the AMLT terms, and the CC-BY 4.0 winner license.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Historical contest terms re-inspected 2026-12-08.
    limitations: Not legal advice; does not summarize every eligibility condition in the linked rules.
  - id: prizes-01
    statement: >-
      The competition offered $50,000 in prizes across six tiers ($15,000, $10,000, $8,000,
      $7,000, and two $5,000 prizes); the API records numPrizes 6 and reward USD 50000.
    kind: source-reported
    evidence:
      - source_id: source-deeppast-official-rules
        locator: "TOTAL PRIZES AVAILABLE block"
        support_summary: The rules state the $50,000 total and the six-tier breakdown.
      - source_id: source-deeppast-official-meta
        locator: "numPrizes and reward JSON fields"
        support_summary: The API records six prizes and a USD 50000 reward.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Historical prize structure.
    limitations: Prize-payout mechanics are not covered in the inspected sources.
  - id: participation-01
    statement: >-
      The API records 2,674 teams, 3,314 competitors, 10,743 joined users, and 68,346
      submissions; the ninth-place write-up states 2,673 teams. The one-team discrepancy is
      recorded without reconciliation.
    kind: source-reported
    evidence:
      - source_id: source-deeppast-official-meta
        locator: "totalTeams, totalCompetitors, totalJoinedUsers, totalSubmissions JSON fields"
        support_summary: The API records the participation totals above.
      - source_id: source-deeppast-9th-writeup
        locator: "TL;DR header ('9th out of 2,673 teams (solo)')"
        support_summary: The author states 2,673 teams.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Historical participation counts as displayed on 2026-12-08.
    limitations: >-
      Counts are as displayed at close; the 2,673-vs-2,674 discrepancy is unreconciled. The
      curated discovery index also lists 2,673 teams — a curation-level lead, not evidence for
      this claim.
  - id: standings-01
    statement: >-
      The 2026-12-08 rendered final standings carry the middle of the table — rank 3 'How I
      Learned to Stop Worrying' at 41.5091 down toward rank 49 'deep pasta' at 37.3550 — with
      rank 9 'Eleftheria 14' at 40.1770 (gold medal, 102 entries) linking the registered
      ninth-place write-up. The rank-1 and rank-2 rows are absent from every render, and middle
      rows can drop between renders (a 2026-12-09 re-fetch during review was missing ranks 11
      and 20); the API records finalLeaderboardHasBeenVerified true.
    kind: source-reported
    evidence:
      - source_id: source-deeppast-official-leaderboard
        locator: "Rendered final standings rows 3–49"
        support_summary: The rendered leaderboard lists the rows and scores above, with rank 9 naming Eleftheria 14 at 40.1770 and linking the ninth-place write-up.
      - source_id: source-deeppast-official-meta
        locator: "finalLeaderboardHasBeenVerified JSON field"
        support_summary: The API records the verified-final-leaderboard flag.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Leaderboard render as of 2026-12-08 (three fetches, stable).
    limitations: Rows 1–2 did not render and renders are not guaranteed complete; the rendered score column carries no explicit split label.
  - id: approach-1st-01
    statement: >-
      Datatech Club (first place, author-reported) discarded train.csv, extracted sentence-level
      pairs from host-provided scholarly PDFs with GLM-OCR layout analysis plus
      Gemini-3.0-pro-preview extraction (and a vibe-coded frontend for unstructured books), added
      Gemini-labeled translations of OARE's untranslated transliterations (llmlabel) and two LLM
      synthetic-data modules (synth1 dictionary-gap-driven, synth2 free), trained 11 ByT5-XL
      models on dataset combinations (10 with the basic Seq2SeqTrainer at bs=64 for 3 epochs, 1
      with a data-quality-weighted custom loss at bs=48 for 4 epochs), and selected final
      translations by weighted MBR over chrF++, BLEU, Jaccard, and length rewards from 10
      candidates per model, with ctranslate2 int8-float32 quantization; the authors report the
      selected submissions at 41.6 public / 42.8 private (plus repeated-n-gram cleaning) and
      41.2 / 42.4 (conservative top-4 ensemble), with the best unselected at 41.5 / 43.2.
    kind: source-reported
    evidence:
      - source_id: source-deeppast-1st-writeup
        locator: "TL;DR; Data is the Most Important; Regarding Model Training and Inference"
        support_summary: The authors describe the data pipeline, the 11-model ensemble, the candidate-generation and weighted-MBR scheme, the quantization, and the reported submission scores.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Author-reported pipeline and scores; the official rank-1 row did not render.
    limitations: The placement rests on the write-up label, index curation, and a second-hand statement; no code section rendered.
  - id: approach-9th-01
    statement: >-
      Eleftheria14 (ninth place, solo; officially verified at rank 9) extracted ~95K
      sentence-level pairs from publications.csv's ~950 OCR'd PDFs via the Gemini batch API
      (with Gemini Vision OCR for scanned pages), repaired them through 30+ invariant-gated
      cleaning passes (frequency-ratio diacritic recovery, Sumerogram and determinative repair,
      lexicon-based fixes), trained four deliberately diverse ByT5-base FP32 models (checkpoint
      soup; two-stage gap fine-tune; joint gap training at higher LR; 80/20 real/augmented
      blend) with bidirectional training, and selected outputs by source-grounded MBR over 16
      candidates (chrF consensus plus lexicon coverage plus source-grounded feature scores with
      dynamic weights), backed by a translation-memory exact-match bypass, a 9-step
      post-processing pipeline, and 3-stage name repair; the author reports 39.2 public / 40.1
      private.
    kind: source-reported
    evidence:
      - source_id: source-deeppast-9th-writeup
        locator: "TL;DR; Data; Cleaning & Normalisation; Training; Inference & Ensemble"
        support_summary: The author describes the extraction, cleaning, four-model training, and SG-MBR selection with the reported scores.
      - source_id: source-deeppast-official-leaderboard
        locator: "Final standings row 9"
        support_summary: The official rendered leaderboard names Eleftheria 14 at 40.1770 with a link to this write-up.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Author-reported pipeline; placement officially verified at rank 9.
    limitations: The code repository was inspected at metadata/README level only; no run was attempted.
  - id: validation-01
    statement: >-
      The two validation accounts are asymmetric and neither publishes a numeric CV benchmark
      tied to its final splits: the first-place authors used 4-fold CV for data-error filtering
      (cross-fold geo_metric < 20), 9:1 splits for three models, eval_loss-based checkpoint
      selection at 3 epochs (distrusting post-3-epoch eval_bleu/chrf gains under train/test
      mismatch), and a partly public-LB-driven final submission choice; the ninth-place author
      used a 90/10 random holdout with per-epoch chrF, found internal eval chrF diverged from
      the leaderboard (+4 points with no LB gain), and made checkpoint selection ultimately
      LB-driven. No shared split, fold protocol, or numeric validation result can be reconstructed
      across the two reports.
    kind: editorial-inference
    evidence:
      - source_id: source-deeppast-1st-writeup
        locator: "Dataset usage (data2/data3 filtering); Regarding Model Training and Inference section 1; TL;DR submission-selection paragraph"
        support_summary: The authors describe the 4-fold CV filtering, the 9:1 splits, the eval_loss checkpoint rule, and the deadline-day public-LB-driven selection.
      - source_id: source-deeppast-9th-writeup
        locator: "Training — Validation subsection"
        support_summary: The author describes the 90/10 holdout, per-epoch chrF, the eval/LB divergence, and LB-driven checkpoint selection.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Editorial synthesis of the two re-inspected write-ups (2026-12-08).
    limitations: Neither account is a controlled protocol; the divergence observations are author-reported.
  - id: lb-private-drift-01
    statement: >-
      Both authors document public/private leaderboard divergence: the ninth-place author reports
      single-model 3-checkpoint MBR inflating from 39.6 public to 38.4 private (−1.2) while
      cross-model SG-MBR gained +0.98 private (39.2→40.1), and sampling MBR gaining +2.95 GeoMean
      on 200 local samples but dropping 2.7 on the LB; the first-place authors selected the
      submission with the higher public-LB rank a day before the deadline and report it was not
      the best on private (42.8 versus the unselected 43.2), citing that outcome as confirming
      their post-processing caution.
    kind: source-reported
    evidence:
      - source_id: source-deeppast-9th-writeup
        locator: "Score Progression table; Key Lessons item 2; What Didn't Work sampling-MBR item"
        support_summary: The author reports the checkpoint-MBR inflation, the cross-model private gain, and the local-vs-LB sampling-MBR reversal.
      - source_id: source-deeppast-1st-writeup
        locator: "TL;DR selected-submission paragraphs"
        support_summary: The authors report the deadline-day selection for higher public-LB rank and the private-score outcome comment.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Author-reported submission scores within this competition's leaderboard dynamics.
    limitations: The divergences are single-observation accounts, not repeated-measurement results.
  - id: convergence-01
    statement: >-
      The two fully inspected top solutions converge on data extraction and cleaning as the
      decisive lever rather than model scale — the first-place authors' title statement 'Data
      Quality Dictates Everything,' their discarded train.csv and LLM-extracted corpora, and the
      ninth-place author's 'Data extraction and cleaning was the biggest differentiator' with
      ByT5-base outperforming ByT5-large — and both pair their models with MBR-family candidate
      selection (weighted MBR over chrF++/BLEU/Jaccard/length rewards; source-grounded MBR over
      chrF consensus/lexicon/source-grounded features). The model-size accounts diverge
      conditionally: the first-place authors report base→large→xl gains with sufficient clean
      data, while the ninth-place author's single ByT5-large run on noisier extracted data
      underperformed the base; both condition larger models on data quality.
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - solution-deeppast-1st#approach-01
      - solution-deeppast-1st#approach-02
      - solution-deeppast-9th#approach-01
      - solution-deeppast-9th#approach-03
      - solution-deeppast-9th#approach-04
    reproduction_ids: []
    conditions: Editorial synthesis of the two re-inspected write-ups (2026-12-08).
    limitations: None of these is a controlled ablation; no shared numeric validation exists; the pattern is a placement observation across two reports, not a measured causal claim.
  - id: differentiation-01
    statement: >-
      The reviewed evidence describes this competition as a low-resource seq2seq translation task
      — about 1,500 document-level training pairs against about 4,000 sentence-level test
      segments from roughly 400 documents, scored by a BLEU/chrF-family composite — with the
      decisive work in external corpora (host PDFs, OARE, lexicons) and LLM-assisted
      extraction/cleaning rather than feature engineering; both documented solutions fine-tune
      pretrained Transformers (ByT5-XL, ByT5-base) and spend inference on candidate generation
      plus MBR selection under long time budgets (the first-place team nearly exhausted a
      9-hour limit).
    kind: editorial-inference
    evidence:
      - source_id: source-deeppast-official-data
        locator: "File and Field Information"
        support_summary: The data page states the training/test sizes and alignment levels underlying the low-resource framing.
      - source_id: source-deeppast-1st-writeup
        locator: "TL;DR; Computing Resources Used"
        support_summary: The authors describe the 11-model ensemble, the ~9-hour inference limit, and the LLM-extracted corpora.
      - source_id: source-deeppast-9th-writeup
        locator: "TL;DR; Training — Hardware"
        support_summary: The author describes the ~95K-pair extraction, the four ByT5-base models, and the DGX Spark training budget.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Editorial characterization from the inspected sources.
    limitations: The metric composition is not officially documented (see metric-01); the low-resource framing uses the data page's approximations.
  - id: lesson-01
    statement: >-
      The safest bounded takeaway is methodological: in a low-resource translation competition
      where the official training set is tiny and the evaluation composite rewards surface
      fidelity, the documented top solutions invested in extracting and repairing external
      bilingual corpora and in candidate-selection decoding rather than in larger models or
      heavier feature engineering; both authors condition model scale on data quality. No report
      is a controlled ablation and no shared validation exists, so this is a placement pattern
      across two reports, not a measured preference.
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - solution-deeppast-1st#approach-01
      - solution-deeppast-1st#philosophy-01
      - solution-deeppast-9th#approach-01
      - solution-deeppast-9th#approach-02
      - solution-deeppast-9th#augmentation-01
    reproduction_ids: []
    conditions: Planning hypotheses from two historical reports; not measured results.
    limitations: Single-competition evidence; placements reflect the full systems including extraction pipelines and decoding budgets, not the model class alone.
  - id: experiment-01
    statement: >-
      A bounded first experiment on data the reader is authorized to use: fine-tune a small
      seq2seq translation model on the official training pairs only, evaluate on a held-out slice
      with a BLEU/chrF-family composite, then add one controlled external-corpus batch (for
      example a handful of digitized publications extracted with an LLM) and compare; report
      per-split scores. Do not infer compute requirements or expected gains from these write-ups —
      the first-place team used A100/H20-class compute and the ninth-place author a DGX Spark at
      ~6–10 hours per model.
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - solution-deeppast-9th#approach-01
      - solution-deeppast-9th#compute-01
      - solution-deeppast-1st#compute-01
    reproduction_ids: []
    conditions: Proposed study design, not an experiment performed by any team; no runtime, hardware, or expected score is known.
    limitations: Does not imply the design reaches the winning scores or fits any hardware budget.
  - id: gaps-01
    statement: >-
      Remaining gaps — the official rank-1 and rank-2 leaderboard rows did not render (the
      leaderboard API is permission-denied), so first place rests on the write-up label, index
      curation, and a second-hand '42.90 private' statement that does not exactly match the
      first-place authors' reported 42.8; the official Evaluation, Timeline, and overview
      task-description sections did not render, so the metric formula and entry/final-submission
      deadlines are not officially documented in the inspected sources; the first-place
      write-up's code/models closing section did not render, so no code source is registered for
      that solution; the ninth-place notebook's source cells did not render (metadata, runtime,
      and table of contents only); 23 of the discovery index's 25 write-up links remain
      unverified leads; and no system was reproduced.
    kind: editorial-inference
    evidence:
      - source_id: source-deeppast-official-overview
        locator: "Render-state note"
        support_summary: The overview record documents that only the dataset-instructions block rendered.
      - source_id: source-deeppast-1st-writeup
        locator: "Render-state note (code/models section absent)"
        support_summary: The write-up record documents that the promised code/models closing section did not render.
      - source_id: source-deeppast-9th-notebook
        locator: "Render-gap note"
        support_summary: The notebook record documents that source cells did not render.
      - source_id: source-deeppast-discovery-index
        locator: "Entry 693 solutions list"
        support_summary: The index record lists the 25 curated links, of which only ranks 1 and 9 were verified by render.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Render and access state as of 2026-12-08; gaps stay gaps.
    limitations: This claim enumerates known unknowns; it does not establish that the missing content is unavailable by any other route.
learning_card:
  outcome: >-
    Compare two documented top solutions for low-resource Old Assyrian Akkadian-to-English
    translation — an 11-model ByT5-XL ensemble with weighted-MBR selection over LLM-extracted OCR
    corpora, and four diverse ByT5-base FP32 models under source-grounded MBR — and explain why
    data extraction and cleaning, not model scale, shaped the standings.
  prerequisites:
    - Understand sequence-to-sequence translation, BLEU/chrF-family composites, and fine-tuning a pretrained Transformer on a small paired corpus.
    - Complete a text-classification baseline before comparing generation pipelines with external-corpus extraction.
  actual_data_access:
    instructions: >-
      For actual-data work, obtain authorized train.csv, published_texts.csv, and publications.csv
      from the official data page; sign-in and rule acceptance may be required. Competition data is
      not bundled. No executed project is published here.
    url: https://www.kaggle.com/competitions/deep-past-initiative-machine-translation/data
---

# Deep Past Challenge - Translate Akkadian to English

This Level 2 evidence map is for readers comparing documented approaches to a low-resource machine-translation task. Kaggle's Deep Past Challenge asked participants to translate Old Assyrian Akkadian cuneiform transliterations into English, scored with a BLEU/chrF-family composite, and closed in March 2026. [claim:task-01] [claim:metric-01] [claim:closed-01]

## At a glance

The two fully inspected reports describe complementary design poles: an LLM-extracted OCR corpus pipeline feeding an 11-model ByT5-XL ensemble with weighted-MBR candidate selection (first place, Datatech Club), and a systematically cleaned Gemini-extracted corpus feeding four diverse ByT5-base FP32 models under source-grounded MBR (ninth place, Eleftheria14, solo). [claim:approach-1st-01] [claim:approach-9th-01] Both authors put data extraction and cleaning above model scale, and both spend inference on candidate generation plus MBR-style selection rather than single-beam decoding. [claim:convergence-01]

**Decision summary.** The documented top solutions converged on external-corpus extraction and repair as the decisive lever, conditioned model size on data quality, and treated public-leaderboard feedback cautiously because local validation diverged from it. [claim:convergence-01] [claim:lb-private-drift-01] The validation accounts are asymmetric — neither publishes a numeric CV benchmark tied to its final splits, so no shared validation benchmark can be reconstructed from them. [claim:validation-01]

**Coverage:** Level 2 / Evidence map. The official data page, rules, competition API, rendered leaderboard (rank 9 and middle rows; rank 1–2 rows absent), both independently authored top-place write-ups, the ninth-place code repository and submission notebook, and the curated discovery index are registered. Rank 9 is matched to the official final leaderboard; rank 1 is author-reported and index-curated because the official rank-1 and rank-2 rows did not render (the leaderboard API is permission-denied). No system has been reproduced. Both write-ups and the official pages were inspected on 2026-12-08 through a rendering proxy; the render-state details are recorded in the source records and below. Gaps stay gaps: the overview's task/Evaluation/Timeline sections, the first-place write-up's code/models section, and the notebook's source cells remain render gaps.

## Problem, data, and evaluation

The task was to translate Old Assyrian Akkadian cuneiform transliterations into English. The official data page describes train.csv as about 1,500 document-level transliteration/translation pairs and the test set as about 4,000 sentence-level segments from roughly 400 unique documents — training alignments are document-level while test alignments are sentence-level — in a Code Competition where test.csv is dummy data replaced by the full test set at scoring. [claim:task-01] Evaluation used the algorithm Kaggle names 'DPI BLEU / chrF++' (maximize); the official Evaluation section did not render, so the metric's exact composition is not officially documented in the inspected sources, and the composite characterization rests on participant usage. [claim:metric-01]

The Data tab lists train.csv, test.csv, sample_submission.csv, and supplemental files: published_texts.csv (~8,000 transliterations with OARE/CDLI/museum metadata), publications.csv (about 880 OCR'd scholarly publications with a has_akkadian page flag), bibliography.csv, OA_Lexicon_eBL.csv, eBL_Dictionary.csv, and resources.csv. [claim:data-01] The files were not downloaded or analyzed for this evidence map. The overview's dataset-instructions block (the only section that rendered) documents the formatting conventions both solutions fight: capitalization encoding proper nouns versus Sumerian logograms, curly-bracket determinatives, <gap>/<big_gap> break markers, and a character table noting training data carries Ḫ ḫ while test data has only H h. [claim:data-01]

The API records a 34% public leaderboard share (approximately 66% private) and up to two final submissions for judging; the rendered leaderboard carries no split-label line. [claim:split-01] **Early data problems are documented by both authors**: the first-place team credits host staff with resolving 'significant data issues that caused a lot of confusion' in the early stages, and the ninth-place author reports the host's has_akkadian page flag was unreliable; no official resolution thread was inspected. [claim:data-issues-01]

## Rules and participation

The rules capped teams at five, allowed five submissions per day and up to two final submissions for judging, required external data to be publicly available and equally accessible at no cost or to meet the Reasonableness Standard, permitted automated machine-learning tools subject to license obligations, and set a CC-BY 4.0 open-source winner license for the winning submission and its source code. [claim:rules-01] The competition offered $50,000 across six prize tiers ($15,000, $10,000, $8,000, $7,000, and two $5,000 prizes). [claim:prizes-01] Participation closed at 2,674 teams per the API (the ninth-place write-up and the discovery index state 2,673 — unreconciled), with 3,314 competitors and 68,346 submissions. [claim:participation-01] These are historical contest terms, not current legal advice.

## Approaches

Datatech Club (first place, author-reported) discarded train.csv and built training corpora by LLM extraction: well-structured books were processed with GLM-OCR layout analysis plus Gemini-3.0-pro-preview extraction into sentence-level pairs, unstructured internet texts used a vibe-coded screenshot-paste-query frontend, OARE's untranslated transliterations were labeled by Gemini (llmlabel), and two synthetic modules filled dictionary gaps (synth1) and generated free pairs (synth2). Eleven ByT5-XL models were trained on dataset combinations — 10 with the basic Seq2SeqTrainer at bs=64 for 3 epochs, 1 with a data-quality-weighted custom loss at bs=48 for 4 epochs — and each final translation was chosen by weighted MBR over chrF++, BLEU, Jaccard, and length rewards from 10 candidates per model (beam search plus temperature sampling), with ctranslate2 int8-float32 quantization. The authors report the selected submissions at 41.6 public / 42.8 private (ensemble plus repeated-n-gram cleaning) and 41.2 / 42.4 (conservative top-4 ensemble), with the best unselected submission at 41.5 / 43.2. [claim:approach-1st-01] Their stated philosophy: pre-process training data as carefully as possible, post-process model output as little as possible.

Eleftheria14 (ninth place, solo; officially verified) extracted ~95K sentence-level pairs from publications.csv's ~950 OCR'd PDFs using the Gemini batch API (Gemini Vision for scanned pages — the only OCR method with high diacritic accuracy and zero false positives in the author's 10-method evaluation), repaired them through 30+ iterative cleaning passes gated by automated invariants (frequency-ratio diacritic recovery at ≥20× corpus ratios, Sumerogram/determinative repair, lexicon-based fixes, removal only as a last resort), and assembled ~163K real pairs across ten sources. Four deliberately diverse ByT5-base models were trained in FP32 with bidirectional training — checkpoint soup, two-stage gap fine-tune, joint gap training at higher LR, and an 80/20 real/augmented blend — and outputs were selected by source-grounded MBR over 16 candidates (chrF consensus + lexicon coverage + source-grounded feature scores with dynamic weights), backed by a translation-memory exact-match bypass (~5% of test sources), a 9-step post-processing pipeline, and 3-stage name repair. The author reports 39.2 public / 40.1 private; the official rank-9 row records 40.1770. [claim:approach-9th-01]

The official rendered final standings carry the middle of the table — rank 3 at 41.5091 down toward rank 49 at 37.3550 across the 2026-12-08 fetches — with rank 9 'Eleftheria 14' at 40.1770 linking the ninth-place write-up; middle rows can drop between renders. The rank-1 and rank-2 rows did not render; the ninth-place write-up states second-hand '1st place: 42.90 private,' which does not exactly match the first-place authors' reported 42.8 (recorded without reconciliation). [claim:standings-01]

**Evidence labels.** Source-reported attributes a statement to an inspected author or official source; editorial-inference marks this guide's synthesis; reproduced would mean this project executed the claim. No Deep Past claim in this guide is reproduced — no code was executed and no run was made.

## Validation strategy

The two validation accounts are asymmetric and neither publishes a numeric CV benchmark tied to its final splits. [claim:validation-01] The first-place authors ran 4-fold CV over data1 for error/hard-sample filtering (cross-fold average geo_metric < 20 flagged 740 tablets for re-extraction), trained three models on 9:1 splits, selected 3-epoch checkpoints by validation eval_loss because continued eval_bleu/chrf gains were untrustworthy under train/test distribution mismatch, and chose the final submission partly by public-LB rank. The ninth-place author used a 90/10 random holdout with per-epoch chrF, found internal eval chrF diverged from the leaderboard (+4 points with no LB gain), and made checkpoint selection ultimately LB-driven.

Both authors document public/private divergence: the ninth-place author's single-model 3-checkpoint MBR inflated from 39.6 public to 38.4 private while cross-model SG-MBR gained +0.98 private, and sampling MBR gained +2.95 GeoMean on 200 local samples but dropped 2.7 on the LB; the first-place authors' deadline-day public-LB-driven selection turned out not to be the best on private. [claim:lb-private-drift-01] Because no account shares a numeric result, the reports cannot be compared on validation; a later comparison would need identical splits, the same BLEU/chrF implementation, and a documented fold protocol before any local value could be reused.

## Top-solution comparison

Compare the documented architecture and validation choices below; the ninth-place score comes from the official final standings, while all first-place scores are author-reported (the official rank-1 row did not render).

| Dimension | [First place](#solution-solution-deeppast-1st-title) Datatech Club | [Ninth place](#solution-solution-deeppast-9th-title) Eleftheria14 |
| --- | --- | --- |
| Model | 11 × ByT5-XL (10 standard + 1 quality-weighted loss) | 4 × ByT5-base FP32, deliberately diverse data mixes |
| Data handling | train.csv discarded; GLM-OCR + Gemini PDF extraction; Gemini-labeled OARE data; two synthetic modules; CV-filtered re-extraction | publications.csv ~95K pairs via Gemini batch/Vision; 30+ invariant-gated cleaning passes; ~163K real pairs from ten sources; gap and entity-swap augmentation |
| Validation | 4-fold CV for error filtering; 9:1 splits; eval_loss checkpoints; partly LB-driven submission choice | 90/10 holdout; per-epoch chrF diverged from LB; LB-driven checkpoints |
| Decoding / selection | Weighted MBR (chrF++, BLEU, Jaccard, length rewards) over 10 candidates per model; ct2 int8-float32 quantization | Source-grounded MBR (chrF consensus + lexicon + SG features, dynamic weights) over 16 candidates; translation-memory bypass; 9-step post-processing; 3-stage name repair |
| Final score | 41.6 public / 42.8 private (selected, with n-gram cleaning); 41.2 / 42.4 (conservative ensemble); 41.5 / 43.2 best unselected — all author-reported | 39.2 public / 40.1 private (author-reported); official final standings 40.1770 (rank 9) |
| Code | None recovered — the write-up's code/models closing section did not render | GitHub repository (Apache-2.0, pinned HEAD f9746a70) + Kaggle notebook (source cells not rendered) |
| Unsuccessful attempts | Decoder-only models, CPT, multilingual prefixes, context, TTA, preprocessing/post-processing standardization abandoned | ByT5-large (single run), DAPT (−3.9 vs baseline), DPO (LB drop), sampling MBR (−2.7 on LB) |
| Rank verification | Author-reported + index-curated; official rank-1 row did not render | Official final leaderboard row 9 (account-level match) |

The approaches agree that the tiny official training set, the damaged-text format, and the surface-fidelity composite make external-corpus extraction and repair the hard part; they differ on model scale (ByT5-XL ×11 versus ByT5-base ×4) and on how much post-processing they accept (minimal-plus-one-deadline-cleaning versus a 9-step pipeline plus name repair). No simpler documented solution offers a verified better tradeoff — but note the first-place authors report the best single checkpoint could have won first place alone, which the sources do not isolate. [claim:convergence-01]

## Decisive techniques and evidence

**Data extraction and cleaning as the decisive lever (both; documented, not isolated).** The first-place title states 'Data Quality Dictates Everything'; the team discarded train.csv and built corpora from host PDFs and OARE with LLM extraction, using 4-fold-CV geo_metric filtering to flag bad tablets for re-extraction. The ninth-place author reports ~95K extracted pairs (~60× train.csv) with 30+ cleaning passes, calls extraction/cleaning 'the biggest differentiator,' and reports that after the host OCR was cleaned this far, re-extracting with Vision did not improve LB scores further. [claim:convergence-01]

**MBR-family candidate selection (both; present, not isolated).** Both solutions generate multiple candidates per source and select by consensus-style utilities: the first-place team combines chrF++, BLEU, Jaccard, and length rewards (referencing a community MBR notebook); the ninth-place author combines chrF consensus, lexicon coverage, and source-grounded feature scores with weights shifting by source verifiability, illustrating on a worked example that source-grounded scoring selects a gap-faithful candidate over the highest-chrF-consensus one. Whether the selection mechanism or the surrounding corpora drove the placements is not measured anywhere in the sources. [claim:convergence-01]

**Model scale conditioned on data quality (documented divergence, both accounts).** The first-place authors switched base→large→xl about 10 days before the end with significant public-LB gains, explicitly prerequisite on sufficient clean data. The ninth-place author's single ByT5-large run on noisier extracted data underperformed ByT5-base (attributed to memorized noise), while noting the third-place team used large/XL successfully with cleaner synthetic data. Both condition larger models on data quality; neither is a controlled ablation. [claim:convergence-01]

**Checkpoint and submission selection under validation divergence (both; documented).** The first-place team distrusted post-3-epoch eval_bleu/chrf gains under distribution mismatch and used eval_loss; the ninth-place author's internal eval chrF diverged from the LB and checkpoints became LB-driven. Both then faced public/private drift at submission-selection time (see validation strategy). [claim:lb-private-drift-01]

**Also present but unevaluated in isolation:** the ninth-place author's gap and entity-swap augmentation families (~124K and ~298K generated pairs), translation-memory exact-match bypass, 9-step post-processing and 3-stage name repair; the first-place team's ct2 quantization/pre-compilation (which saved 30 minutes and prevented a timeout) and the deadline-day repeated-n-gram cleaning. The sources do not measure their individual contributions.

## Bounded lesson

The safest takeaway is methodological: in a low-resource translation competition where the official training set is tiny (~1,500 document-level pairs) and the evaluation composite rewards surface fidelity, the documented top solutions invested in extracting and repairing external bilingual corpora and in candidate-selection decoding rather than in larger models or heavier feature engineering, and both condition model scale on data quality. No report is a controlled ablation and no shared numeric validation exists, so this is a placement pattern across two reports, not a measured preference. [claim:lesson-01]

## Suggested first experiment

On data the reader is authorized to use, fine-tune a small seq2seq translation model on the official training pairs only, evaluate on a held-out slice with a BLEU/chrF-family composite, then add one controlled external-corpus batch (for example a handful of digitized publications extracted with an LLM) and compare. Report per-split scores separately; do not infer compute requirements or expected gains from these write-ups — the first-place team used A100/H20-class compute and the ninth-place author a DGX Spark at ~6–10 hours per model. [claim:experiment-01]

## Gaps

The official rank-1 and rank-2 leaderboard rows did not render and the leaderboard API is permission-denied, so first place rests on the write-up label, index curation, and a second-hand '42.90 private' statement that does not exactly match the first-place authors' reported 42.8. [claim:gaps-01] The official Evaluation, Timeline, and overview task-description sections did not render, so the metric formula and entry/final-submission deadlines are not officially documented in the inspected sources. The first-place write-up's code/models closing section did not render, so no code source is registered for that solution; the ninth-place notebook's source cells did not render (metadata, runtime, and table of contents only); 23 of the discovery index's 25 write-up links (ranks 2–8, 10–15, 20, 21, 23, 25, 26, 29, 30, 32, 47, 49) remain unverified leads; the rules page required a retry render; and no system was reproduced. [claim:gaps-01]

## Unsuccessful approaches

The attempts below were reported as unsuccessful by the authors of the reviewed sources; none is a controlled ablation.

The ninth-place author reports ByT5-large failing to outperform the base model in a single run (attributed to memorized noise, with cleaner synthetic data noted as the likely unlock via the third-place team's results); one DAPT attempt on ~820K raw-Akkadian lines that improved encoder probing (61% vs 29% name copying) but misaligned the decoder's cross-attention, causing repetition loops at 34.6 versus the 38.5 baseline (−3.9); DPO, which improved eval metrics but dropped the LB score by overfitting to training gold n-grams; and sampling-based MBR (temperature 0.7, MBR-8), which gained +2.95 GeoMean on 200 local samples but dropped 2.7 points on the LB. [View the ninth-place solution record](#solution-solution-deeppast-9th-title)

The first-place authors list decoder-only models (Qwen, translate-gemma), continual pre-training (corpus quality poor and hard to clean), multilingual prefix training, context, test-time augmentation, and preprocessing/post-processing standardization among approaches tried and abandoned; the repeated-n-gram cleaning was ultimately added to one selected submission only a day before the deadline for public-LB rank, not through experimentation. [View the first-place solution record](#solution-solution-deeppast-1st-title)

## Compute and reproduction

The first-place team trained early ByT5-base models on 1 × A100 and later ByT5-XL models on 8 × H20 (university compute support), and ran quantized-ensemble inference data-parallel on '2*T5 GPUs' (the author's phrasing; GPU model not identified), nearly exhausting a 9-hour time limit; ctranslate2 pre-compilation saved 30 minutes without which the 11-model ensemble would have timed out. No wall-clock totals per model are published. The ninth-place author trained all four models on an NVIDIA DGX Spark (Grace Blackwell GB10, unified memory) at ~6–10 hours per model; the submission notebook render reports 2m 48s on GPU T4 x2 for inference, and the repository README states inference runs on a T4 16GB.

Code availability diverges: the ninth-place solution publishes the Eleftheria14/Deep_Past_Gold_Solution repository (Apache-2.0, main HEAD f9746a70, inspected at tree/README/docs level; the Kaggle notebook rendered metadata and runtime but no source cells), while the first-place write-up's promised code/models section did not render, so no code source is registered for that solution. No reproduction was attempted, and no reproduction receipt exists for either solution. Extraction and gap-augmentation pipelines in both solutions depend on paid external LLM APIs (Gemini, GLM-OCR) and the host-provided PDF corpus.

## Transferable lessons and limits

**What could transfer.** For a new low-resource translation task with a tiny official training set, two documented hypotheses carry over: (a) extracting and repairing external bilingual corpora can dominate model-scale choices — both authors put extraction/cleaning first and both condition larger models on data quality; and (b) candidate-generation plus consensus-style selection (MBR family) is a realistic inference-time lever when local validation diverges from the leaderboard, provided the selection utility is grounded in verifiable source features. [claim:convergence-01] [claim:lb-private-drift-01]

**When it does not transfer.** The pipelines depend on host-provided OCR'd scholarly PDFs and paid LLM extraction APIs; competitions without such corpora cannot reuse them. The first-place ensemble consumed nearly the entire 9-hour inference limit and required quantization tooling; the approach assumes a long inference budget. The ninth-place author's LB-driven checkpoint selection presumes reliable public feedback — on this competition the 90/10 holdout diverged from the LB, so that heuristic is competition-specific. The translation-memory bypass depends on ~5% train/test source overlap. Single-competition evidence with no shared split cannot establish causal gains for any transferred idea. [claim:lesson-01]

**A disconfirming experiment.** Run the official-pairs-only baseline and one controlled external-corpus batch on identical splits and budget with a BLEU/chrF-family composite; if the external batch does not beat the baseline consistently across held-out slices, the 'extraction dominates' pattern does not transfer to that problem. This experiment is proposed, not measured.

**Differentiation from other guides.** This is the project's first machine-translation/generation record; the task taxonomy has no translation id, so the record leaves `tasks` empty rather than forcing an ill-fitting label (registry gap, recorded in Gaps). The published [Disaster Tweets guide](/competitions/nlp-getting-started/) and [LLM-Detect AI-Generated Text guide](/competitions/llm-detect-ai-generated-text/) document text-classification workflows with feature fitting and ensemble selection; Deep Past is the opposite pole — a pretrained seq2seq Transformer fine-tuned on extracted external corpora, where the decisive work is data repair and candidate selection under a surface-fidelity composite rather than feature engineering. The LMSYS guide concerns LLM-as-judge evaluation; here LLMs appear inside the participants' data pipelines (extraction, labeling, quality judging), a distinct LLM-era pattern. [claim:differentiation-01]

**Canonical practices.** Linked as related reading: [model comparison](/practices/model-comparison/) and [experiment receipts](/practices/experiment-receipts/). The extraction, cleaning, and MBR-selection lessons above remain single-competition observations whose evidence is not registered inside those practices.

## Sources, gaps, and corrections

The task, data files, rules, prizes, participation, lifecycle, and the rendered final standings are linked to Kaggle's official pages and competition API. The model descriptions, validation accounts, unsuccessful attempts, and the public/private drift observations are from two independent participant write-ups; the ninth-place solution additionally has a published code repository and notebook. Rank 9 is matched to the official final leaderboard; rank 1 is author-reported and index-curated, with the official row a render gap; no score, hardware capacity, or reproduction claim is inferred from rankings. [claim:task-01] [claim:metric-01] [claim:data-01] [claim:data-issues-01] [claim:rules-01] [claim:prizes-01] [claim:participation-01] [claim:standings-01] [claim:split-01] [claim:closed-01]

Readable links: official data page <https://www.kaggle.com/competitions/deep-past-initiative-machine-translation/data>, rules <https://www.kaggle.com/competitions/deep-past-initiative-machine-translation/rules>, leaderboard <https://www.kaggle.com/competitions/deep-past-initiative-machine-translation/leaderboard>, overview <https://www.kaggle.com/competitions/deep-past-initiative-machine-translation/overview>, competition API <https://www.kaggle.com/api/i/competitions.CompetitionService/GetCompetition?competitionName=deep-past-initiative-machine-translation>, first-place write-up <https://www.kaggle.com/competitions/deep-past-initiative-machine-translation/writeups/dpc-1st-data-quality-dictates-everything>, ninth-place write-up <https://www.kaggle.com/competitions/deep-past-initiative-machine-translation/writeups/9th-place-solution-for-the-deep-past-challenge-c>, ninth-place code repository <https://github.com/Eleftheria14/Deep_Past_Gold_Solution>, ninth-place notebook <https://www.kaggle.com/code/eleftheria14/3-model-source-grounded-mbr-chrf-35-10-55>, and the curated discovery index <https://kaggle.farid.one/> (raw <https://raw.githubusercontent.com/faridrashidi/kaggle-solutions/main/data/competitions.yml>).

**Render-state note (2026-12-08).** Kaggle pages were inspected through the r.jina.ai rendering proxy with ~12s pacing: data page 9,517 bytes (full), rules 1,411-byte cookie shell on first attempt then 36,364 bytes on retry (full), leaderboard 9,934–9,938 bytes across three fetches (rows 1–2 consistently absent; middle rows can drop between renders — a 2026-12-09 re-fetch during review was missing ranks 11 and 20), overview 7,343 bytes and /overview/evaluation 7,354 bytes and root 7,334 bytes (all rendering only the dataset-instructions block; task/Evaluation/Timeline/Prizes sections absent), first-place write-up 18,973 bytes full body (18,984 on a second render; a cache-busted retry returned a 571-byte CAPTCHA shell; the promised code/models closing section absent in every render), ninth-place write-up 38,783 bytes (full), ninth-place notebook 5,828 bytes (metadata, runtime 2m 48s · GPU T4 x2, 16-cell table of contents; source cells absent). The leaderboard API returned HTTP 403 ('Permission competitions.get was denied') on both unauthenticated and token-authorized attempts. The farid competitions.yml index was fetched directly (959,290 bytes, file commit 02be839f, 2026-12-06). The ninth-place GitHub repository was fetched via the GitHub API and raw fetches (HEAD f9746a70; README 10,184 bytes; docs/solution_writeup.md mirror 37,644 bytes consistent with the Kaggle render). Review history: review-deeppast-237 (qwen4-35b-a3b) returned REQUEST_CHANGES at 438fe1a on 2026-12-09; this corrected head awaits re-review at the exact head. Correction (2026-12-09): review-driven unlinking of source-deeppast-official-leaderboard-api from the guide's source_ids (the source stays registered with its dated access_note, godaddy precedent), removal of its gaps-01 evidence citation, removal of source-deeppast-discovery-index citations from participation-01 and solution-deeppast-1st rank-01 (the curation figures move to conditions/limitations), and softened leaderboard render-completeness wording; no factual claim changed.

## Unresolved questions

- What are the official rank-1 and rank-2 rows and scores? The rendered leaderboard omits them and the API is permission-denied; the second-hand '42.90 private' for first place does not exactly match the first-place authors' reported 42.8.
- What is the exact DPI BLEU / chrF++ formula and aggregation? The official Evaluation section did not render; participant usage indicates a BLEU/chrF-family composite without confirming weights or tokenization.
- When were the entry and final-submission deadlines? The overview's Timeline section did not render.
- Can the first-place code and models be recovered by another route, and can the ninth-place notebook's source cells be inspected?
- How were the early-competition data issues officially resolved, and were any leaderboard rescores applied?
- Do the 23 unverified discovery-index write-up links (ranks 2–8, 10–15, 20, 21, 23, 25, 26, 29, 30, 32, 47, 49) corroborate or complicate the convergence pattern documented here?
