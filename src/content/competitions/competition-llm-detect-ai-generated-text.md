---
# Competition guide — see templates/competition.md and docs/content-model.md.
# Drafted 2026-12-06 by the author-llmdetect subagent; published after exact-head
# independent review per docs/editorial-workflow.md, with reviewer identity
# and date recorded in the frontmatter below.
schema_version: 1
id: competition-llm-detect-ai-generated-text
slug: llm-detect-ai-generated-text
status: published
title: "LLM - Detect AI Generated Text: diverse synthetic datamixes, a prompt-split leaderboard, and a CPU-only efficiency track"
summary: >-
  An evidence map of four independently authored primary sources for Kaggle's
  LLM Detect AI Generated Text competition (October 2023 - January 2024):
  the 1st-place team scaled a ~160k-example synthetic datamix built from the
  PERSUADE corpus and both proprietary and fine-tuned open LLMs into a
  rank-averaged ensemble of Mistral-7B QLoRA, DeBERTa-v3, Ghostbuster-feature
  and unsupervised-neighbour models (private ROC AUC 0.987824); the 2nd-place
  author pivoted from unstable DeBERTa finetuning to ~500k SlimPajama
  human/AI continuation pairs and student-essay LM finetuning for domain
  adaptation (0.983412); the 3rd-place team combined deobfuscated 12
  DeBERTa-v3-large models with an adjusted tfidf pipeline (0.974994); and the
  Efficiency-track record documents a tfidf+CatBoost CPU pipeline cut from
  >2 hours to ~8 minutes with small measured ablations. The public and private
  test data are split by prompt, so public-LB ranks mislead, and the separate
  runtime-weighted Efficiency Prize is not comparable to main-track ranks.
short_summary: "AI-generated text detection across prompt splits: synthetic datamixes, Mistral QLoRA, DeBERTa ensembles, and a fast CPU track."
learning_card:
  outcome: "Explain how the winners of an AI-text detection competition used diverse synthetic data and domain adaptation under a prompt-split leaderboard, and why the separate CPU-only Efficiency Prize track rewards runtime ablations instead of model scale."
  prerequisites:
    - "Understand binary classification with ROC AUC, fine-tuning pretrained transformers, and how leaderboard splits (here, by prompt) can make public scores unreliable."
  actual_data_access:
    instructions: "For actual-data work, obtain authorized copies of train_essays.csv, test_essays.csv (dummy), train_prompts.csv, and sample_submission.csv from the official data page. Sign-in and rule acceptance are required; no license line was visible on the inspected data-page render, and competition data is not bundled. No executed project is published here."
    url: https://www.kaggle.com/competitions/llm-detect-ai-generated-text/data
reviewed_by: review-llmdetect subagent qwen4-35b-a3b (policy-named Claude Sonnet unavailable)
reviewed_at: '2026-12-06'
meta_kaggle_id: "61542"
kaggle_bible_completeness_level: 2
kaggle_bible_completeness_label: evidence-map
editorial_status: published
kaggle_slug: llm-detect-ai-generated-text
competition_url: "https://www.kaggle.com/competitions/llm-detect-ai-generated-text"
end_date: "2024-01-22"
coverage: reviewed
modalities:
  - text
tasks:
  - binary-classification
dataset_characteristics:
  - grouped-entities
  - distribution-shift
  - imbalanced
  - small-labeled-set
  - external-data
metrics:
  - id: roc-auc
    name: "ROC AUC"
    direction: maximize
    aggregation: >-
      Area under the ROC curve between the predicted probability and the
      observed target; each submission predicts P(essay was generated) for
      every test id. This is the official main-track ranking metric.
    source_id: source-llmdetect-official-overview
  - id: efficiency-score
    name: "Efficiency Prize score (runtime-weighted AUC)"
    direction: minimize
    aggregation: >-
      Efficiency = AUC / (Benchmark - max AUC) + RuntimeSeconds / 32400,
      minimized, where AUC is the submission's main-metric score, Benchmark is
      the sample_submission.csv score, max AUC is the maximum private-
      leaderboard AUC of all submissions, and RuntimeSeconds is the
      submission's evaluation time. Eligibility requires a selected (or
      auto-selected) finalist ranked above the benchmark on the private
      leaderboard and CPU-only execution. The efficiency track is ranked
      separately from the main leaderboard.
    source_id: source-llmdetect-official-efficiency
learning_goals:
  - "Recognize a detection task whose test prompts and generative models are undisclosed, and see how top teams substituted data diversity and community prompt identification for host disclosure."
  - "Read the prompt-split public/private test design as the reason public-LB ranks mislead, and prefer prompt-aware validation before trusting a leaderboard position."
  - "Separate data-side levers (synthetic datamix, continuation pretraining, domain adaptation) from model-side levers (QLoRA, DeBERTa variants, rank ensembling) using the documented per-model scores."
  - "Compare main-track ROC AUC scores with efficiency-track scores only within their own tracks, and treat the runtime-weighted metric as a separate optimization target."
solution_ids:
  - solution-llmdetect-1st
  - solution-llmdetect-efficiency-3rd
practice_ids:
  - practice-fold-scheme-comparability
  - practice-compute-planning
source_ids:
  - source-llmdetect-official-overview
  - source-llmdetect-official-data
  - source-llmdetect-official-efficiency
  - source-llmdetect-official-leaderboard
  - source-llmdetect-1st-writeup
  - source-llmdetect-1st-summary-post
  - source-llmdetect-1st-code
  - source-llmdetect-1st-notebook
  - source-llmdetect-1st-dataset
  - source-llmdetect-2nd-writeup
  - source-llmdetect-2nd-notebook
  - source-llmdetect-2nd-dataset
  - source-llmdetect-3rd-writeup
  - source-llmdetect-3rd-notebook
  - source-llmdetect-efficiency-writeup
  - source-llmdetect-efficiency-notebook
  - source-llmdetect-tfidf-baseline-notebook
  - source-llmdetect-efficiency-lb-notebook
  - source-llmdetect-persuade-thread
claims:
  - id: task-01
    statement: >-
      LLM - Detect AI Generated Text (Kaggle id 61542, October 31, 2023 -
      January 22, 2024) asks participants to build a model that identifies
      whether an essay was written by a middle or high school student or by a
      large language model, hosted by The Learning Agency Lab with Vanderbilt
      University in collaboration with Kaggle. The dataset mixes student-
      written essays and essays generated by a variety of LLMs; the stated
      goal includes replicating typical detection scenarios with texts of
      moderate length, multiple subjects, and multiple unknown generative
      models, to incentivize features that generalize across models.
    kind: source-reported
    evidence:
      - source_id: source-llmdetect-official-overview
        locator: "Overview and Description sections"
        support_summary: The overview frames the student-vs-LLM essay detection task and the unknown-generative-models goal.
      - source_id: source-llmdetect-official-data
        locator: "Dataset introduction"
        support_summary: The data page states the ~10,000-essay mix of student and LLM-written essays.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official competition framing, 2023-2024 edition."
    limitations: "Does not certify current data availability or any historical score."
  - id: metric-01
    statement: >-
      The main metric is ROC AUC, maximized: "Submissions are evaluated on
      area under the ROC curve between the predicted probability and the
      observed target." Each submission predicts, for every test id, the
      probability that the essay was generated; the page's metric tag reads
      "Roc Auc Score".
    kind: source-reported
    evidence:
      - source_id: source-llmdetect-official-overview
        locator: "Evaluation and Submission File sections; metric tag"
        support_summary: The overview gives the ROC AUC evaluation sentence, the id/generated submission format, and the metric tag.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official evaluation description."
    limitations: "Winners are determined by private-leaderboard ranking; the page does not further explain tie-breaking or submission selection."
  - id: efficiency-metric-01
    statement: >-
      The competition ran a separate Efficiency Prize track. Eligible
      submissions must be among the team's selected (or auto-selected)
      finalists, be ranked on the private leaderboard above the
      sample_submission.csv benchmark, and run CPU-only ("The Efficiency Prize
      is CPU Only"). Their score, to be minimized, is Efficiency = AUC /
      (Benchmark - max AUC) + RuntimeSeconds / 32400, where Benchmark is the
      sample-submission score and max AUC the best private-leaderboard AUC of
      all submissions. Efficiency prizes ($20,000/$10,000/$8,000/$7,000/$5,000)
      are separate from leaderboard prizes of the same amounts, and winning one
      does not preclude the other. Standings were published in the host-
      maintained Efficiency Leaderboard notebook (daily public ranks during
      the competition; private efficiency scores after it ends).
    kind: source-reported
    evidence:
      - source_id: source-llmdetect-official-efficiency
        locator: "Efficiency Prize Evaluation and Efficiency Score sections"
        support_summary: The official page defines eligibility, the CPU-only rule, the efficiency formula, and the leaderboard notebook.
      - source_id: source-llmdetect-official-overview
        locator: "Prizes section (Efficiency Prizes list; link to the evaluation page)"
        support_summary: The overview lists the separate efficiency prize amounts and links the evaluation page.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official evaluation description, 2023-2024 edition."
    limitations: "The formula is quoted as printed; the sources do not explain the denominator's sign convention."
  - id: data-01
    statement: >-
      The dataset comprises about 10,000 essays written in response to one of
      seven essay prompts; students read one or more source texts and wrote a
      response, and "this same information may or may not have been provided
      as input to an LLM when generating an essay". Essays from two of the
      prompts form the training set; the remaining essays form the hidden test
      set. Nearly all training essays were student-written, with only a few
      generated examples given. The test set holds about 9,000 essays (student
      and LLM generated); test_essays.csv is dummy data replaced by the full
      test set at scoring time. Files: {test|train}_essays.csv (id, prompt_id,
      text, generated target absent from test), train_prompts.csv (prompt_id,
      prompt_name, instructions, source_text in Markdown), and
      sample_submission.csv.
    kind: source-reported
    evidence:
      - source_id: source-llmdetect-official-data
        locator: "Dataset introduction; Code Competition note; File and Field Information"
        support_summary: The data page states the prompt structure, the near-all-human training set, the ~9,000-essay test set, and the file/field list.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official data description at access time."
    limitations: "Exact training row counts are not shown on the rendered page; the data files were not downloaded."
  - id: code-requirements-01
    statement: >-
      This is a Code Competition: submissions must be made through notebooks
      with at most 9 hours of CPU or GPU run-time, internet access is disabled
      during submission runs, freely and publicly available external data
      (including pre-trained models) is allowed, and the submission file must
      be named submission.csv.
    kind: source-reported
    evidence:
      - source_id: source-llmdetect-official-overview
        locator: "Code Requirements section"
        support_summary: The overview lists the notebook-only, 9-hour, no-internet, and external-data conditions.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official competition rules."
    limitations: "The external-data clause does not explicitly address training data generated by the team itself (see rules-ambiguity-01)."
  - id: hosts-prizes-01
    statement: >-
      The competition was hosted by The Learning Agency Lab (an independent
      nonprofit in Arizona) with Vanderbilt University in collaboration with
      Kaggle, supported by the Bill & Melinda Gates Foundation, Schmidt
      Futures, and the Chan Zuckerberg Initiative. Timeline: start October 31,
      2023; entry deadline and team merger deadline January 15, 2024; final
      submission deadline January 22, 2024 (11:59 PM UTC). Leaderboard prizes
      are $20,000/$10,000/$8,000/$7,000 and $5,000 for places 5-7; Efficiency
      prizes match; total Prizes & Awards $110,000. The organizers are cited
      as Jules King, Perpetual Baffour, Scott Crossley, Ryan Holbrook, and
      Maggie Demkin.
    kind: source-reported
    evidence:
      - source_id: source-llmdetect-official-overview
        locator: "Description; Acknowledgments; Timeline; Prizes; Citation sections"
        support_summary: The overview states the hosts, supporters, deadline dates, prize structure, and citation.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official page at access time."
    limitations: "A 'Late Submission' badge was visible in the header render; its conditions are not explained on the inspected page."
  - id: participation-01
    statement: The overview's participation widgets report 19,362 entrants, 5,264 participants, 4,358 teams, and 110,052 submissions.
    kind: source-reported
    evidence:
      - source_id: source-llmdetect-official-overview
        locator: "Participation widgets"
        support_summary: The overview page shows the four participation counts.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Widget values as rendered on 2026-12-06."
    limitations: "Counts are as displayed at access time; the inventory row for this competition is not registered here."
  - id: leaderboard-01
    statement: >-
      On the final private main leaderboard, rank 1 was the team displayed as
      emoji "🔍 📝 🕵️‍♂️ 🤖" with ROC AUC 0.987824 (gold, 331 entries), rank 2
      was Guanshuo Xu with 0.983412 (gold, 74 entries), and rank 3 was nlp
      team with 0.974994 (gold, 280 entries); the top three scores are very
      tight (spread ~0.013). The leaderboard page carries the statement that
      "the private leaderboard is calculated with approximately 54% of the
      test data" and that the competition has completed. Write-up slugs on
      lower rows document public/private and track movement: rank 9 LLMLab
      ("1st-public-9th-private"), rank 40 Kelvin ("1st place efficiency
      prize"), rank 47 SuperFei ("4th place in efficiency lb").
    kind: source-reported
    evidence:
      - source_id: source-llmdetect-official-leaderboard
        locator: "Final leaderboard rows 1-3, 9, 40, 44, 47; 54%-of-test banner (author-observed page-self render on the 2026-12-07 re-fetch)"
        support_summary: The 2026-12-06 snapshot carries these rows and write-up slugs; the 54% banner did not render in the proxy snapshot but was confirmed via a search-engine rendering of the same URL; the author-observed 2026-12-07 re-fetch rendered the banner directly on the page and restored rows 13 and 29 (all 49 rows present), but independent same-day re-verification was not established — Kaggle renders are intermittent.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Rendered snapshot inspected 2026-12-06; author-observed re-fetch 2026-12-07."
    limitations: "The 2026-12-06 rendered table dropped ranks 13 and 29 and shows no per-team public scores; the author-observed 2026-12-07 re-fetch rendered all 49 rows (including 13 and 29) and the 54% banner page-self (not independently re-verified); the rank-1 team name rendered only as emoji in that observation."
  - id: prompt-structure-01
    statement: >-
      The hosts never revealed the test generative models. Community
      investigation established that the two training prompts are exact
      matches to prompts in the PERSUADE corpus (also used for the feedback
      competitions), that the test prompts were identified by participants
      (discussion 453410), and that PERSUADE holds 15 prompts with prompts 2
      and 12 in the training set; the 2nd-place author states the test prompts
      are from the Persuade corpus only (5 prompts) and that the source
      articles referenced by the test prompts could not be found except the
      Venus one, raising the concern that hosts generated test texts from
      those articles. The 2nd-place presentation additionally states that the
      public and private test data are split by prompt.
    kind: source-reported
    evidence:
      - source_id: source-llmdetect-persuade-thread
        locator: "Post body (PERSUADE match; strikethrough 10-prompt note; 'The test prompts have been identified'; 15-prompt list)"
        support_summary: The 1st-place author documents the prompt provenance and community identification of the test prompts.
      - source_id: source-llmdetect-2nd-writeup
        locator: "Body (Persuade test prompts; missing source articles)"
        support_summary: The 2nd-place author states the test prompts come from Persuade and describes the missing-articles concern.
      - source_id: source-llmdetect-2nd-dataset
        locator: "Winner presentation PDF, Data slides"
        support_summary: The author's presentation states "Private and public test data split by prompt".
      - source_id: source-llmdetect-official-data
        locator: "Dataset introduction"
        support_summary: The official page says the source-text information "may or may not have been provided as input to an LLM".
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Community identification is participant-reported, not an official host disclosure; discussion 453410 was not separately fetched."
    limitations: "The exact test prompt set and generator list were never officially confirmed in the inspected sources."
  - id: first-approach-summary-01
    statement: >-
      The 1st-place solution (registered as a solution record) centers on an
      incrementally curated ~160k-example datamix (~40k human) built from the
      entire 15-prompt Persuade corpus, texts from proprietary LLMs
      (gpt-3.5, gpt-4, claude, cohere, gemini, palm), open-source LLMs, public
      datasets, and open LLMs fine-tuned on PERSUADE, with obfuscation
      augmentations; models included Mistral-7B (Q)LoRA (r=64, alpha=16,
      dropout 0.1, q/k/v/o_proj), three DeBERTa-v3 strategies, a 100-feature
      Ghostbuster SVM/Random-Forest ensemble, and an unsupervised-neighbour
      variant, blended by rank averaging. Per-model author-reported scores
      span public 0.942-0.966 and private 0.943-0.984, and the team attributes
      the result primarily to datamix quality rather than modeling choices.
    kind: source-reported
    evidence:
      - source_id: source-llmdetect-1st-writeup
        locator: "tldr; Datamix; Models; Ensemble sections"
        support_summary: The write-up's composition, model list, and data-over-models hypothesis.
      - source_id: source-llmdetect-1st-summary-post
        locator: "Post body (model bullets)"
        support_summary: Per-model private/public scores and the ~160k/~40k datamix size.
    supports_claim_refs:
      - "solution-llmdetect-1st#datamix-01"
      - "solution-llmdetect-1st#rank-ensemble-01"
    reproduction_ids: []
    conditions: "Author-reported; see the solution record for full claim-level detail."
    limitations: "The final ensemble score is not the sum or average of the per-model scores; nothing was reproduced."
  - id: second-approach-01
    statement: >-
      The 2nd-place author (Guanshuo Xu, solo) first finetuned DeBERTa models
      on datasets shared by other competitors and got "nearly perfect CV but
      much lower and unstable public LB score"; after abandoning that, he
      reproduced a community pretraining approach, creating about half a
      million human/AI pairs from SlimPajama with various LLMs (his
      presentation: ~500,000 long docs from a C4 subset, random truncation,
      1024-token prompts, LLM continuations as positives, original text as
      negatives, deberta-v3-large one epoch at max length 768), reaching
      public/private 0.916/0.967. Because the test prompts come from Persuade
      and the source articles were missing, he finetuned language models on
      student essays via h2o-llmstudio (llama2 and Mistral 7B family) so
      generated texts mimic student writing including article citations and
      typos; finetuning the classifier on that data reached ~0.94/0.98. The
      final kernel ensembled two deberta-v3-large and one deberta-large models
      finetuned on his data and on the DAIGT-V4 dataset (presentation table:
      six-model ensemble 0.9672 public / 0.9834 private), and his best public
      score came from blending with a 0.961 tfidf kernel "but the private
      score is lower".
    kind: source-reported
    evidence:
      - source_id: source-llmdetect-2nd-writeup
        locator: "Body (pivot; SlimPajama pretraining; LM finetuning; final ensemble; tfidf blend)"
        support_summary: The author's documented pivot, recipes, and score progression.
      - source_id: source-llmdetect-2nd-dataset
        locator: "Winner presentation PDF (pretraining recipe; finetuning recipe; model table)"
        support_summary: The presentation's generation LLMs, sampling temperatures, data sizes, and per-model public/private table.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Author-reported; solo author voice; hardware reported in comments as NVIDIA RTX A6000 x3."
    limitations: "No GitHub repository is linked in the inspected sources; the generation code was updated after the write-up (author comments) and was not inspected."
  - id: third-approach-01
    statement: >-
      The 3rd-place team (nlp team: Maslov, Isaev, KKY, Ahmed, Khizbullin)
      combined a tfidf pipeline with 12 deberta-v3-large models via a
      weighted probability average. Preprocessing applied a community
      deobfuscator only to texts with more than 15 errors. Four models trained
      on 11k iteratively selected generated/rephrased essays (initial model on
      a shared external dataset; each iteration adds the 500 human and 500
      generated samples the previous model failed with highest distance from
      the true label) reached 0.927 public / 0.845 private best single.
      Inspired by a community post, they generated continuations of pile and
      SlimPajama with ~35 open-source models across three temperature
      scenarios (500k/1m/1.2m samples; default hyperparameters; max length 256,
      1512 at inference; batch 48), with the best single model at 0.956 public
      / 0.967 private. The tfidf pipeline (based on hubert101's "0.960|
      Phrases are keys" notebook) gained +250 iterations per estimator, voting
      weights [0.05, 0.225, 0.225, 0.5], and 1k confident test pseudo-labels,
      moving private from 0.893 to 0.927 at unchanged public; both variants
      were selected. A two-step weighted-probability ensemble and per-prompt
      UMAP distance postprocessing (clipped to (0.9, 1.1)) slightly improved
      both leaderboards. Comments report an 8-model ensemble at 0.959 public /
      0.967 private ("didn't help much") and training hardware of 8-core Xeon
      with A6000 or A100-80GB.
    kind: source-reported
    evidence:
      - source_id: source-llmdetect-3rd-writeup
        locator: "Transformers Ensemble; Tfidf Pipeline; Final Ensemble; Postprocessing sections; comment thread"
        support_summary: The team's pipeline, selection algorithm, continuation generation, ensemble steps, postprocessing, and comment-reported scores/hardware.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Author-reported; team voice; five named authors."
    limitations: "The notebook's displayed private score (0.975009) differs slightly from the leaderboard's 0.974994; the training-code dataset was not separately registered."
  - id: approach-contrast-01
    statement: >-
      The four documented approaches optimize different axes. The 1st-place
      team scaled synthetic-data diversity (proprietary + fine-tuned open LLMs
      on PERSUADE, augmentation, rank-averaged ensemble) and attributes the
      win to data over modeling. The 2nd-place author scaled continuation
      pretraining (~500k SlimPajama pairs) and then domain-adapted to the test
      prompts via student-essay LM finetuning, explicitly to close the gap
      between participant-generated and organizer-generated text. The 3rd team
      combined large-scale continuation training with hard-example selection,
      deobfuscation, and tfidf ensembling. The Efficiency-track record is the
      only one that optimizes runtime: small measured ablations (drop lightgbm
      -0.001, 3,5-to-3,4 ngrams -0.003, CatBoost 1000->10 iterations, drop
      MNB +0.005 CV) cut a >2-hour tfidf pipeline to ~8 minutes on CPU while
      keeping public AUC above 0.956. All four treat the training data as the
      decisive resource; only the efficiency record treats compute time as the
      scarce resource.
    kind: editorial-inference
    evidence:
      - source_id: source-llmdetect-1st-writeup
        locator: "tldr; Datamix; Models sections"
        support_summary: Data-over-models attribution and datamix scale.
      - source_id: source-llmdetect-2nd-writeup
        locator: "Body (pivot; pretraining; domain adaptation)"
        support_summary: Pretraining scale and the stated gap-closing rationale.
      - source_id: source-llmdetect-3rd-writeup
        locator: "Transformers Ensemble; Tfidf Pipeline sections"
        support_summary: Continuation scale, selection algorithm, and tfidf combination.
      - source_id: source-llmdetect-efficiency-writeup
        locator: "Runtime optimization phases 1-5"
        support_summary: The runtime-first ablation chain and final 8-minute/0.956+ result.
    supports_claim_refs:
      - "solution-llmdetect-1st#datamix-01"
      - "solution-llmdetect-1st#rank-ensemble-01"
      - "solution-llmdetect-efficiency-3rd#runtime-optimizations-01"
    reproduction_ids: []
    conditions: >-
      Holds for the four reviewed sources only; other top teams' approaches
      (ranks 4+) were not registered here.
    limitations: >-
      The contrast is an editorial reading of author write-ups, not a
      controlled comparison; the efficiency record's rank is author-reported.
  - id: score-comparability-01
    statement: >-
      Scores are comparable only within a track and split. The top main-track
      private scores are very tight (0.987824 vs 0.983412 vs 0.974994), a
      ~0.013 spread across the podium. Public-LB positions mislead on this
      competition because the public and private test data are split by
      prompt: documented cases include LLMLab's "1st-public-9th-private"
      write-up slug, the 2nd-place author's tfidf blend being best on public
      but lower on private, and the efficiency team's cluster-ensemble public
      gain with documented private degradation. The efficiency track is ranked
      by a separate minimized runtime-weighted metric on CPU-only finalists,
      so its scores and ranks are not comparable to main-track ranks; the
      registered efficiency record's pinned notebook private score (0.902804)
      sits far below its write-up's public figure ("above 0.956"). Cross-team
      comparisons should rely on private values and documented validation
      protocols rather than public-LB positions.
    kind: editorial-inference
    evidence:
      - source_id: source-llmdetect-official-leaderboard
        locator: "Rank 1-3 scores; rank 9 write-up slug"
        support_summary: Podium spread and the public/private rank-shift slug.
      - source_id: source-llmdetect-2nd-writeup
        locator: "Body (tfidf blend best public, lower private)"
        support_summary: Author-documented public/private divergence of his blend.
      - source_id: source-llmdetect-efficiency-writeup
        locator: "Another ensembling section; final result sentence"
        support_summary: Public gain with private degradation and the >0.956 public figure.
      - source_id: source-llmdetect-2nd-dataset
        locator: "Winner presentation PDF, Data slides"
        support_summary: The presentation states that private and public test data are split by prompt.
    supports_claim_refs:
      - "solution-llmdetect-1st#private-prompt-01"
      - "solution-llmdetect-efficiency-3rd#cluster-ensemble-01"
      - "solution-llmdetect-efficiency-3rd#notebook-score-01"
    reproduction_ids: []
    conditions: "Comparability caveat for any reading of this competition's numbers."
    limitations: "The full extent of public/private movement is not documented beyond the cited cases; efficiency standings were unreadable."
  - id: compute-span-01
    statement: >-
      Compute is not comparable across the registered records. The 1st-place
      team trained its models outside Kaggle on rented Jarvislabs instances
      (4x NVIDIA A100 40GB or A6000 48GB, accelerate DDP, ~3-4 hours per
      detector run; total program cost unstated) and published an inference-
      only notebook (37m 20s on 2x T4; best submission reportedly ~6 hours).
      The 2nd-place author reports 3x RTX A6000 and published a 2m 20s
      notebook. The 3rd team reports 8-core Xeon with A6000 or A100-80GB and a
      10m 10s P100 notebook. The efficiency record is CPU-only by rule with a
      reported ~8-minute pipeline (notebook logs a 41-second failed run).
      Notebook submissions from the transformer teams are therefore inference
      stages of externally trained models, not end-to-end reproductions of the
      winning systems. An audit lead attributing 50-150 hours per person of
      1st-place training could not be verified in any inspected comment
      thread and is not cited here.
    kind: editorial-inference
    evidence:
      - source_id: source-llmdetect-1st-code
        locator: "README Sections 1.1-1.2 and 2"
        support_summary: External rented compute and per-run training times.
      - source_id: source-llmdetect-1st-summary-post
        locator: "Comment thread ('~6hrs'; hardware context)"
        support_summary: Author-reported best-submission runtime.
      - source_id: source-llmdetect-2nd-writeup
        locator: "Comment thread (RTX A6000 x3)"
        support_summary: Author-reported hardware.
      - source_id: source-llmdetect-3rd-writeup
        locator: "Comment thread (Xeon/A6000/A100)"
        support_summary: Author-reported hardware.
      - source_id: source-llmdetect-efficiency-notebook
        locator: "Notebook metadata (Runtime 41s; no GPU)"
        support_summary: CPU-consistent runtime metadata for the efficiency record.
    supports_claim_refs:
      - "solution-llmdetect-1st#resources-training-01"
      - "solution-llmdetect-1st#resources-inference-01"
      - "solution-llmdetect-efficiency-3rd#resources-runtime-01"
    reproduction_ids: []
    conditions: "Comparability caveat; hardware figures are author-reported."
    limitations: "Total training hours for the 1st-place program are unstated; the deferred 50-150h lead remains unresolved."
  - id: rules-ambiguity-01
    statement: >-
      Rules/compliance ambiguity: the Code Competition rules allow "freely &
      publicly available external data ... including pre-trained models" but
      do not explicitly address training data generated by the team itself.
      The 1st-place datamix deliberately includes outputs of proprietary LLMs
      (gpt-3.5, gpt-4, claude, cohere, gemini, palm), and the hosts never
      revealed the test generators. In the comment threads inspected for this
      review (the 1st-place summary discussion, the 2nd- and 3rd-place
      write-up threads), no official host ruling appears on whether
      self-generated training data — including proprietary-LLM outputs — had
      to be made public or otherwise disclosed. This is recorded as an
      unresolved rules/compliance ambiguity, not as a finding that any rule
      was broken.
    kind: editorial-inference
    evidence:
      - source_id: source-llmdetect-official-overview
        locator: "Code Requirements section"
        support_summary: The external-data clause as printed, with no team-generated-data provision.
      - source_id: source-llmdetect-1st-writeup
        locator: "Datamix section (proprietary LLM category)"
        support_summary: The winning team's documented use of proprietary-LLM outputs.
      - source_id: source-llmdetect-1st-summary-post
        locator: "Rendered comment thread (no host ruling present)"
        support_summary: No official ruling on data-release questions appears in the inspected thread.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Absence of a visible ruling in the inspected threads; the full discussion archive was not exhaustively reviewed."
    limitations: "A lead referencing a comment thread without an official ruling could not be located live; this claim states what the inspected sources show, not that no ruling exists anywhere."
  - id: lesson-01
    statement: >-
      Bounded lesson: for a detection task with undisclosed test prompts and
      generators, the documented winners show three transferable moves —
      (a) substitute host disclosure with data diversity: build synthetic
      training data across many generators and decoding settings and adapt to
      the in-domain corpus (1st place: proprietary + fine-tuned open LLMs on
      PERSUADE; 2nd place: ~500k continuation pairs then student-essay LM
      finetuning to mimic source-cited student writing; 3rd place: ~35 open
      models for continuations plus hard-example selection), (b) distrust raw
      public-LB ranks when the test split is structured (public/private split
      by prompt; documented 1st-public-to-9th-private and public-up/private-
      down cases) and validate with prompt-aware splits, and (c) on a
      runtime-weighted CPU-only track, small measured ablations (drop weak
      estimators, shrink n-gram range, cut boosting iterations) can buy large
      runtime savings at tiny score cost (-0.001, -0.003, +0.005 CV) while
      keeping AUC above 0.956. The moves are bounded by the evidence: (a)
      depends on generation compute (external multi-GPU for 1st place; A6000s
      for 2nd) and on proprietary-LLM access whose compliance is unresolved
      here; (b) and (c) are budget-agnostic in principle but their measured
      sizes come from author-reported values that were not reproduced.
    kind: editorial-inference
    evidence:
      - source_id: source-llmdetect-1st-writeup
        locator: "tldr; Datamix sections"
        support_summary: Data-diversity attribution and generation breadth.
      - source_id: source-llmdetect-2nd-writeup
        locator: "Body (pretraining; domain adaptation)"
        support_summary: Continuation pretraining and student-essay adaptation.
      - source_id: source-llmdetect-efficiency-writeup
        locator: "Runtime optimization phases 1-5"
        support_summary: The measured runtime ablation deltas.
      - source_id: source-llmdetect-2nd-dataset
        locator: "Winner presentation PDF, Data slides"
        support_summary: Prompt-split public/private test design.
    supports_claim_refs:
      - "solution-llmdetect-1st#datamix-01"
      - "solution-llmdetect-efficiency-3rd#runtime-optimizations-01"
    reproduction_ids: []
    conditions: >-
      Inferred from four author write-ups on one competition; not a controlled
      result.
    limitations: >-
      The ablation numbers are author-reported leaderboard/CV values; nothing
      here reproduces them, and the moves' sizes will not transfer
      automatically to other tasks or budgets.
  - id: first-experiment-01
    statement: >-
      Suggested first experiment (editorial inference): before any large-scale
      generation, reproduce the 2nd-place author's documented failure mode at
      small scale — train one small DeBERTa baseline on competition data plus
      a shared external dataset, evaluate under a prompt-grouped split (keep
      each prompt entirely in one fold), and compare fold variance against the
      public-LB behavior; then generate a few thousand human/AI continuation
      pairs from a held-out corpus slice with 2-3 open LLMs and retrain the
      same baseline. Stop when the prompt-grouped CV stabilizes and the
      validation/public-LB gap is quantified, before committing to the
      ~500k-pair or 160k-example scales. This mirrors the 2nd-place pivot
      ("nearly perfect CV but much lower and unstable public LB") and the 3rd
      team's unreliable-CV note; it is a design sketch, not a reproduction,
      and does not fit the winning compute budget unless measured.
    kind: editorial-inference
    evidence:
      - source_id: source-llmdetect-2nd-writeup
        locator: "Body (initial finetuning failure; pivot)"
        support_summary: The documented CV-vs-public-LB instability that motivated the pivot.
      - source_id: source-llmdetect-3rd-writeup
        locator: "Final Ensemble section (CV 'unreliable')"
        support_summary: The 3rd team's own caveat about local CV reliability.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: >-
      A starting protocol for practitioners in this niche; assumes access to
      the competition data under its terms and to open-LLM generation capacity.
    limitations: >-
      The stopping criterion is this guide's suggestion, not a sourced
      threshold; no winning score is implied.
  - id: gaps-01
    statement: >-
      Documented gaps: the host-maintained Efficiency Leaderboard notebook's
      standings table could not be read in the inspected snapshot (re-checked
      2026-12-07: still client-rendered and absent), so the Efficiency-track
      3rd place rank rests on the author's write-up (author-report basis); the
      rank-1 team's leaderboard display name rendered only as emoji (confirmed
      still emoji-only on the 2026-12-07 re-fetch), so the roster comes from
      the write-ups; two pinned notebooks display private scores slightly
      different from the leaderboard (0.987402 vs 0.987824; 0.975009 vs
      0.974994); runtime figures are unreconciled across sources (37m 20s vs
      ~6 hours; 8 minutes vs 41 seconds; >2 hours vs 1m 40s); the efficiency
      notebook's logged run is marked "failure" and one of its inputs is
      private; the 50-150h/person 1st-place compute lead could not be
      verified; no official ruling on public release of self-generated data
      was found in the inspected threads; ranks 4+ are unregistered and the
      2nd- and 3rd-place teams have guide-level claims only, not solution
      records; and all deltas are author-reported, not reproduced.
    kind: editorial-inference
    evidence:
      - source_id: source-llmdetect-efficiency-lb-notebook
        locator: "Notebook snapshot (metadata rendered; standings table not rendered on 2026-12-06 or the 2026-12-07 re-fetch)"
        support_summary: The efficiency standings were unreadable in the inspected render and in the 2026-12-07 re-fetch.
      - source_id: source-llmdetect-official-leaderboard
        locator: "Rendered leaderboard snapshot"
        support_summary: Rank-1 team name rendered as emoji in the 2026-12-06 snapshot and in the author-observed 2026-12-07 re-fetch (not independently re-verified); rows 13 and 29 dropped in the 2026-12-06 snapshot and rendered in the author-observed re-fetch.
      - source_id: source-llmdetect-1st-notebook
        locator: "Notebook metadata (Private Score 0.987402; unavailable inputs)"
        support_summary: Score mismatch and non-restorable inputs for the 1st-place notebook.
      - source_id: source-llmdetect-efficiency-notebook
        locator: "Notebook metadata (41.1 second run - failure; Private Dataset input)"
        support_summary: Failed logged run and private input for the efficiency notebook.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "State of the inspected sources on 2026-12-06."
    limitations: "These gaps can be closed by future reviews; none blocks the registered claims."
---

## At a glance

LLM - Detect AI Generated Text (Kaggle id 61542, October 31, 2023 - January 22, 2024) asks for a probability that each middle/high-school essay was generated by an LLM rather than written by a student, scored by ROC AUC [claim:task-01][claim:metric-01]. The instructive part is the hidden-test design: the hosts never revealed the test prompts' generative models, the public and private test data are split by prompt, and training data contains almost no generated essays — so every documented winner had to construct its own synthetic positives and distrust raw public-LB ranks [claim:data-01][claim:prompt-structure-01][claim:score-comparability-01]. The 1st-place team's ~160k-example datamix (proprietary LLMs plus open LLMs fine-tuned on PERSUADE, blended by rank averaging) reached 0.987824 private, with modeling "less important" than datamix quality [claim:first-approach-summary-01]; the 2nd-place author's pivot to ~500k SlimPajama continuation pairs plus student-essay domain adaptation reached 0.983412 [claim:second-approach-01]; the 3rd team's 12 DeBERTa models plus an adjusted tfidf pipeline reached 0.974994 [claim:third-approach-01]; and a fourth, separately ranked CPU-only Efficiency Prize track rewarded a tfidf+CatBoost pipeline cut from >2 hours to ~8 minutes with small measured ablations [claim:efficiency-metric-01][claim:approach-contrast-01]. The top three private scores are separated by only ~0.013 [claim:leaderboard-01].

**Coverage:** reviewed. Two solution records are registered — the main-track 1st place (official-final-private basis, 0.987824) and the Efficiency-track 3rd place (author-report basis) — and four independently authored primary write-ups (1st, 2nd, 3rd, efficiency) are registered as sources, with the 2nd- and 3rd-place approaches carried as guide-level claims rather than solution records. Official overview, data, Efficiency Prize Evaluation, and leaderboard pages; the 1st-place MIT-licensed GitHub repository; six notebooks (including the host Efficiency Leaderboard notebook); two author datasets; and two discussion posts (Raja Biswas's summary; Nicholas Broad's PERSUADE-match thread) are also registered. Kaggle pages are JS-rendered and were inspected through the r.jina.ai rendering proxy on 2026-12-06; the GitHub repository was inspected as text via the GitHub API and raw.githubusercontent.com. Leaderboard ranks 4+ and the 2nd/3rd solution records are unregistered gaps [claim:gaps-01].

**Suggested first experiment — editorial inference:** before any large-scale generation, reproduce the 2nd-place author's documented failure mode at small scale: train one small DeBERTa baseline on competition data plus a shared external dataset, evaluate under a prompt-grouped split, and quantify the validation/public-LB gap before generating a few thousand continuation pairs with 2-3 open LLMs and retraining; stop when the prompt-grouped CV stabilizes [claim:first-experiment-01]. It is a design sketch supported by the 2nd-place write-up and the 3rd team's unreliable-CV caveat, not a reproduction, and it does not fit the winning compute budget unless measured.

## Suggested first experiment — editorial inference

Before any large-scale synthetic generation, reproduce the 2nd-place author's documented split-mismatch risk at small scale: train one compact baseline (such as a small DeBERTa model or a CPU-only TF-IDF baseline) on authorized competition essays plus one small shared external set, evaluated under a prompt-grouped split where each prompt stays entirely inside one fold [claim:first-experiment-01]. Measure fold-to-fold ROC AUC variance and compare it against a naive random split on the same data, logging wall-clock runtime alongside score so CPU-versus-GPU trade-offs stay explicit [claim:efficiency-metric-01]. Stop once the prompt-grouped CV variance and split gap are quantified — before investing in large multi-generator continuation corpora or ensemble search. This is an editorial design sketch grounded in [claim:first-experiment-01] and [claim:score-comparability-01], not a reproduction, and implies no target score.

## Problem, data, and evaluation

The prediction unit is the essay: each test row has an `id` and a `prompt_id`, and the submission must predict P(generated) per essay [claim:data-01]. The dataset holds about 10,000 essays written in response to one of seven prompts; students read one or more source texts and wrote a response, and the official page notes the source-text information "may or may not have been provided as input to an LLM when generating an essay" [claim:data-01]. Two prompts form the training set (nearly all student-written, with only a few generated examples) and the remaining essays form the hidden test set of about 9,000 essays; `test_essays.csv` is dummy data replaced at scoring time [claim:data-01]. This is a small-labeled-set, imbalanced, prompt-grouped detection problem whose train/test split is by prompt — the structure that drives every validation caveat below [claim:data-01][claim:score-comparability-01].

The hosts never revealed the test generative models, and the description explicitly targets "multiple, unknown generative models" [claim:task-01]. Community investigation matched the two training prompts exactly to the PERSUADE corpus (15 prompts; prompts 2 and 12 in train), identified the test prompts from that corpus, and the 2nd-place author adds that the test prompts ask for essays based on source articles he could not find (except the Venus one) — raising the concern that hosts generated test texts from those articles [claim:prompt-structure-01].

The main metric is ROC AUC, maximized, over predicted probabilities of the `generated` target [claim:metric-01]. The second track is the Efficiency Prize: CPU-only finalist submissions that beat the sample-submission benchmark on the private leaderboard are ranked by Efficiency = AUC / (Benchmark - max AUC) + RuntimeSeconds / 32400, minimized, with standings in the host-maintained Efficiency Leaderboard notebook [claim:efficiency-metric-01]. This is a Code Competition: notebook submissions with at most 9 hours of CPU or GPU runtime, internet disabled, freely and publicly available external data (including pre-trained models) allowed, submission file `submission.csv` [claim:code-requirements-01]. The external-data clause does not explicitly address team-generated training data — see the rules/compliance ambiguity below [claim:rules-ambiguity-01].

Rules and scale: The Learning Agency Lab hosted with Vanderbilt University in collaboration with Kaggle (supported by the Bill & Melinda Gates Foundation, Schmidt Futures, and Chan Zuckerberg Initiative); entry and merger deadlines were January 15, 2024, final submission January 22, 2024; leaderboard and efficiency prizes are $20,000/$10,000/$8,000/$7,000/$5,000 pools totaling $110,000 [claim:hosts-prizes-01]. Participation reached 19,362 entrants, 5,264 participants, 4,358 teams, and 110,052 submissions [claim:participation-01].

## Approaches

**1st place (registered as solution-llmdetect-1st).** The team built an incrementally curated datamix of ~160k examples (~40k human) around the entire 15-prompt Persuade corpus, adding human texts from GPT2-output, ELLIPSE, NarrativeQA, Wikipedia, NLTK Brown and IMDB, and generated essays from four source categories: proprietary LLMs (gpt-3.5, gpt-4, claude, cohere, gemini, palm), open-source LLMs, existing public datasets, and open LLMs fine-tuned on PERSUADE (instruction tuning, one-topic-hold-out, span-wise generation), with varied decoding configs and obfuscation augmentations [View evidence](#evidence-solution-llmdetect-1st-datamix-01). Models: Mistral-7B (Q)LoRA sequence classifier (r=64, alpha=16, dropout 0.1, q/k/v/o_proj) — the best single model at 0.984 private / 0.966 public [View evidence](#evidence-solution-llmdetect-1st-mistral-lora-01); three DeBERTa-v3 strategies (BCE with continuous labels; custom-tokenizer + MLM + pseudo-labels; pairwise ranking) [View evidence](#evidence-solution-llmdetect-1st-deberta-variants-01); a Ghostbuster variation with 100 probability-mixing features over Llama 7b/Tiny Llama 1.1B feeding an SVM + Random Forest ensemble [View evidence](#evidence-solution-llmdetect-1st-ghostbuster-01); and an unsupervised-neighbour variant with mistral-based weak labelling [View evidence](#evidence-solution-llmdetect-1st-unsupervised-01). Predictions were combined by rank averaging with minor weighting, most weight on mistral; the team hypothesizes datamix quality mattered more than modeling because every single model was already in the gold range [View evidence](#evidence-solution-llmdetect-1st-rank-ensemble-01)[View evidence](#evidence-solution-llmdetect-1st-single-model-01). The official final private score is 0.987824 [View evidence](#evidence-solution-llmdetect-1st-final-result-01).

**2nd place (Guanshuo Xu, solo; guide-level claims only).** After initial DeBERTa finetuning on shared datasets produced "nearly perfect CV but much lower and unstable public LB", the author pivoted to reproducing a community pretraining recipe: ~500k human/AI pairs from SlimPajama (his presentation: ~500,000 C4-subset docs, random truncation, 1024-token LLM continuations as positives), fine-tuning deberta-v3-large for 0.916/0.967 public/private [claim:second-approach-01]. Because the test prompts are Persuade prompts whose source articles he could not find, he then finetuned language models (llama2 and Mistral 7B family) on student essays via h2o-llmstudio so generated texts mimic student writing including article citations and typos, lifting the classifier to ~0.94/0.98 [claim:second-approach-01]. His final kernel ensembled two deberta-v3-large and one deberta-large models trained on his data and on DAIGT-V4 (presentation table: six-model ensemble 0.9672/0.9834), and his best public score came from blending with a 0.961 tfidf kernel — "but the private score is lower" [claim:second-approach-01].

**3rd place (nlp team; guide-level claims only).** The team combined a tfidf pipeline with 12 deberta-v3-large models via a two-step weighted probability average, after deobfuscation preprocessing applied only to texts with more than 15 errors [claim:third-approach-01]. Four models trained on 11k iteratively selected essays (hard-example mining: add the samples the previous model failed with highest distance from the true label) reached 0.927/0.845 best single; continuations of pile and SlimPajama generated with ~35 open-source models (500k/1m/1.2m samples; max length 256, 1512 at inference; batch 48) reached 0.956/0.967 best single [claim:third-approach-01]. The tfidf pipeline — adjusted from hubert101's "0.960| Phrases are keys" notebook with +250 iterations, voting weights [0.05, 0.225, 0.225, 0.5], and 1k confident test pseudo-labels — moved private from 0.893 to 0.927 at unchanged public; per-prompt UMAP distance postprocessing (clipped to (0.9, 1.1)) slightly improved both leaderboards [claim:third-approach-01].

**Efficiency-track 3rd place (registered as solution-llmdetect-efficiency-3rd, author-report basis).** HongCheng and Z.F took the hubert101 tfidf baseline (>2 hours reported runtime) and cut it with five measured ablations: drop lightgbm (-0.001 public, saves 1 hour), 3,5-to-3,4 ngrams (-0.003, half the runtime), CatBoost iterations 1000 -> 100 -> 10 (performance almost unchanged), drop MNB (+0.005 CV, +0.003 public), and Bayes-optimized CatBoost for 10 iterations (SGD modified_huber; CatBoost depth 4, l2 7.3467, lr 0.5997) — reaching ~8 minutes with public AUC above 0.956 [View evidence](#evidence-solution-llmdetect-efficiency-3rd-runtime-optimizations-01)[View evidence](#evidence-solution-llmdetect-efficiency-3rd-hyperparams-01)[View evidence](#evidence-solution-llmdetect-efficiency-3rd-baseline-01). An unsupervised-cluster ensemble added ~0.0015 public for 60 seconds but degraded the private score (author attributes it to hidden-test imbalance) [View evidence](#evidence-solution-llmdetect-efficiency-3rd-cluster-ensemble-01). The pinned notebook displays private 0.902804 with a 41-second logged run marked "failure" [View evidence](#evidence-solution-llmdetect-efficiency-3rd-notebook-score-01).

The four approaches agree that the training data is the decisive resource and disagree on how to construct it: 1st place maximizes generator and decoding diversity; 2nd place maximizes continuation scale then domain-adapts to the test prompts; 3rd place mixes large-scale continuations with hard-example selection and classical ensembling; the efficiency record spends almost no compute and buys runtime with measured ablations [claim:approach-contrast-01].

## Validation strategy

No documented winner describes a fold protocol that another team could copy directly. The 1st-place team reports per-prompt evaluation on an eval set and attributes its private>public behavior to prioritizing generation for the (community-identified) test prompts [View evidence](#evidence-solution-llmdetect-1st-private-prompt-01). The 2nd-place author's experience is the clearest validation warning on this competition: finetuning on shared datasets gave "nearly perfect CV but much lower and unstable public LB", which is why he abandoned it; his presentation states the public and private test data are split by prompt, which is exactly the structure that makes row-level CV optimistic [claim:second-approach-01][claim:prompt-structure-01]. The 3rd team selected training data by leaderboard feedback (iterative hard-example mining stopped when LB stopped improving) and calls its own local CV "unreliable" [claim:third-approach-01]. The efficiency team used local CV only for the MNB ablation and public-LB deltas elsewhere, and documents a case where a public gain came with private degradation [View evidence](#evidence-solution-llmdetect-efficiency-3rd-cluster-ensemble-01).

Because the public and private test data are split by prompt and the test prompts were only known through community identification, prompt-grouped validation is the only split family that matches the generalization this task demands; cross-team CV comparisons are further contaminated because the top teams' synthetic training scopes overlap in method and partly in source corpora (SlimPajama appears in both the 2nd- and 3rd-place recipes) [claim:score-comparability-01].

## Top-solution comparison

| Rank | Track | Team | Final private ROC AUC | Central moves |
| --- | --- | --- | --- | --- |
| 1 | Main leaderboard | Team displayed as emoji "🔍 📝 🕵️‍♂️ 🤖" (Raja Biswas, Nicholas Broad, Udbhav Bamba per write-ups) | 0.987824 (official final private) | ~160k diverse datamix (proprietary + PERSUADE-fine-tuned open LLMs); Mistral-7B QLoRA + DeBERTa variants + Ghostbuster features; rank-averaged ensemble [claim:first-approach-summary-01][claim:leaderboard-01] |
| 2 | Main leaderboard | Guanshuo Xu | 0.983412 (official final private) | ~500k SlimPajama continuation pretraining; student-essay LM finetuning for domain adaptation; 3-model DAIGT-V4 ensemble + tfidf blend [claim:second-approach-01][claim:leaderboard-01] |
| 3 | Main leaderboard | nlp team | 0.974994 (official final private) | 12 deberta-v3-large (hard-example selection + ~35-model continuations) + adjusted tfidf pipeline; two-step probability ensemble; UMAP postprocessing [claim:third-approach-01][claim:leaderboard-01] |
| 3 | Efficiency (author-reported) | HongCheng + Z.F | Not applicable (separate runtime-weighted metric; pinned notebook private 0.902804) | tfidf+SGD+CatBoost CPU pipeline; five measured runtime ablations; >2h -> ~8min at public AUC >0.956 [View evidence](#evidence-solution-llmdetect-efficiency-3rd-runtime-optimizations-01) |

The 0.987824, 0.983412 and 0.974994 figures are leaderboard-verified private scores; the efficiency record's rank rests on the author's write-up because the efficiency standings table did not render (re-checked 2026-12-07: still absent) [claim:gaps-01]. Comparability caveats for any reading of these numbers [claim:score-comparability-01][claim:compute-span-01]:

- **Separate metric.** The efficiency track is ranked by a minimized runtime-weighted score on CPU-only finalists, not by ROC AUC; its ranks and prizes are independent of the main leaderboard, and the registered efficiency record's scores must not be compared with main-track scores.
- **Public-to-private movement.** The public and private test data are split by prompt: LLMLab's write-up slug records "1st-public-9th-private", the 2nd-place author's tfidf blend was best on public but lower on private, and the efficiency team documents a public gain with private degradation. The rendered leaderboard shows no per-team public scores, so the full extent of the shift is undocumented in the inspected sources.
- **Compute span.** The 1st-place team trained on rented external 4x A100/A6000 instances (~3-4h per detector run; total program cost unstated) and published an inference-only notebook (37m 20s on 2x T4; best submission reportedly ~6 hours); the efficiency record runs a CPU pipeline of ~8 minutes. Neither score implies the other's budget is reachable.
- **Score proximity.** The podium spread is ~0.013 (0.987824 vs 0.983412 vs 0.974994), so small documented deltas are within podium range; no public-LB position from this competition should be read as a private placement without the prompt-split caveat.

## Decisive techniques and evidence

- **Synthetic-data diversity over modeling (1st).** The authors attribute the win to datamix quality: proprietary LLMs (gpt-3.5/gpt-4/claude/cohere/gemini/palm) plus open LLMs fine-tuned on PERSUADE (instruction tuning, one-topic-hold-out, span-wise generation), varied decoding (contrastive search, guidance scale, typical_p, high temperature/top-k, fill-in-the-blank), and obfuscation augmentations; every single model was already gold-range. Conditions: generation compute and proprietary-LLM access. Limitation: author attribution, not an ablation [View evidence](#evidence-solution-llmdetect-1st-datamix-01)[View evidence](#evidence-solution-llmdetect-1st-rank-ensemble-01).
- **Continuation pretraining at scale (2nd, echoed by 3rd).** ~500k SlimPajama human/AI pairs (truncation-point recipe) fine-tuned deberta-v3-large reached 0.916/0.967 public/private — the 2nd-place author's own report calls the step the pivot that worked; the 3rd team scaled the same idea to 1m-1.2m samples with ~35 generators (best single 0.956/0.967). Conditions: generation compute and filtering (length, code/math, language, letter ratio). Limitation: author-reported; the two scales are not directly comparable across teams [claim:second-approach-01][claim:third-approach-01].
- **Domain adaptation to the test prompts (2nd).** LM finetuning on student essays (h2o-llmstudio; llama2/Mistral 7B family; temperatures 1.0-1.3) so generated texts cite source articles and include typos, closing the participant-vs-organizer generation gap; classifier finetuned on the result reached ~0.94/0.98. Conditions: knowledge of the test prompts (community-identified) and the missing source articles. Limitation: the author's gap hypothesis is not host-confirmed [claim:second-approach-01][claim:prompt-structure-01].
- **Iterative hard-example selection (3rd).** Each mining iteration adds the 500 human and 500 generated samples the previous model failed with highest distance from the true label; selection stopped when LB stopped improving (best single 0.927/0.845). Conditions: an LB-feedback loop. Limitation: leaderboard-driven selection is exactly the practice the prompt-split caveat warns about [claim:third-approach-01].
- **Deobfuscation preprocessing above a threshold (3rd).** The community deobfuscator was applied only to texts with more than 15 errors, plus symbol normalization. Conditions: error-count threshold chosen by the team. Limitation: no isolated ablation reported [claim:third-approach-01].
- **tfidf baseline lineage (3rd, efficiency).** Both records build on hubert101's "0.960| Phrases are keys" notebook (idea attributed to @datafan07; the notebook's table of contents credits an original paragraph by ERTUĞRUL DEMIR). The 3rd team's adjustments (+250 iterations, voting weights, 1k confident pseudo-labels) moved private 0.893 -> 0.927; the efficiency team cut the same baseline's runtime [claim:third-approach-01][View evidence](#evidence-solution-llmdetect-efficiency-3rd-baseline-01).
- **Rank-averaged ensemble (1st).** Ranks instead of raw probabilities, averaged across models with minor weighting (most on mistral-7b). Conditions: heterogeneous model outputs. Limitation: weighting values unpublished [View evidence](#evidence-solution-llmdetect-1st-rank-ensemble-01).
- **Per-prompt UMAP postprocessing (3rd).** For prompts with >1000 samples, scale predictions by human/generated nearest-neighbor distance ratios clipped to (0.9, 1.1); slightly improved both leaderboards. Conditions: prompt-grouped test structure. Limitation: author-reported, small effect [claim:third-approach-01].
- **Measured runtime ablations (efficiency).** Drop lightgbm (-0.001), 3,5-to-3,4 ngrams (-0.003), CatBoost 1000->10 iterations, drop MNB (+0.005 CV/+0.003 public), Bayes-tuned 10-iteration CatBoost: >2h -> ~8min at public AUC >0.956. Conditions: a tfidf+linear/CatBoost pipeline on CPU. Limitation: the exact public value is a stated lower bound; the notebook's 41-second logged run is unreconciled and marked failed [View evidence](#evidence-solution-llmdetect-efficiency-3rd-runtime-optimizations-01)[View evidence](#evidence-solution-llmdetect-efficiency-3rd-final-public-01).

## Unsuccessful approaches

Documented attempts that did not help or were abandoned, as reported by the authors:

- The 1st-place team had difficulty getting Ghostbuster working as originally structured and removed the structured search across operations, replacing it with the fixed 100-feature construction [View evidence](#evidence-solution-llmdetect-1st-unsuccessful-ghostbuster-01).
- The 2nd-place author's initial DeBERTa finetuning on datasets shared by other competitors produced "nearly perfect CV but much lower and unstable public LB score" and was abandoned for the pretraining pivot [claim:second-approach-01].
- The 3rd team's 5 models finetuned on the selected 11k dataset had slightly higher public but ~0.005 worse private than the large-dataset models; their 8-model transformer ensemble "didn't help much, maybe because weights were poorly optimized" (0.959/0.967 vs the best single 0.956/0.967) [claim:third-approach-01].
- The efficiency team's unsupervised-cluster ensemble improved public ~0.0015 but degraded the private score (author attributes it to hidden-test imbalance); final inclusion is undocumented [View evidence](#evidence-solution-llmdetect-efficiency-3rd-cluster-ensemble-01).

This list is not exhaustive: absence of a documented failure does not mean every experiment worked, and several documented limitations (the unreadable efficiency standings, the failed logged notebook run) are gaps rather than failures.

## Compute and reproducibility

Compute configurations differ by an order of magnitude and are reported only partially. The 1st-place team trained outside Kaggle on rented Jarvislabs instances (Ubuntu 20.04.5, Xeon Silver 4216, "4 x NVIDIA A100 40GB GPU OR 4 x NVIDIA A6000 48GB GPU", PyTorch-2.1 image, accelerate DDP with 4 processes), with ~3 hours per mix_v16 detector run and ~4 hours per mix_v26 run; total program hours and rental cost are unstated [View evidence](#evidence-solution-llmdetect-1st-resources-training-01). Its pinned inference notebook ran 37m 20s on 2x T4 and displays private 0.987402, while the authors separately state the best submission ran ~6 hours [View evidence](#evidence-solution-llmdetect-1st-resources-inference-01). The 2nd-place author reports "NVIDIA RTX A6000 x 3" and a 2m 20s T4x2 notebook; no GitHub repository is linked in the inspected sources. The 3rd team reports 8-core Intel Xeon with A6000 (48 GB RAM) or A100-80GB (96 GB RAM) and a 10m 10s P100 notebook. The efficiency record is CPU-only by rule: the write-up reports ~8 minutes (clean code saved ~20 seconds), while the pinned notebook logs a 41-second run marked "failure" with one private input dataset [View evidence](#evidence-solution-llmdetect-efficiency-3rd-resources-runtime-01).

Code availability: the 1st-place team published an MIT-licensed training repository (inspected as text at pinned commit 1e82418d on 2026-12-06 via the GitHub API and raw.githubusercontent.com; not executed; no data or weights downloaded) plus an Apache 2.0 inference notebook whose cells were not readable and whose inputs include datasets marked "[Dataset no longer available]". The 2nd-place author published an Apache 2.0 inference notebook and a training-code/data dataset whose page rendered as his winner-presentation PDF in this review. The 3rd team published an Apache 2.0 inference notebook and a training-code dataset (not separately registered). The efficiency record's Apache 2.0 notebook was copied from a teammate's notebook and has one private input. No solution was reproduced; no competition data files were downloaded. An audit lead attributing 50-150 hours per person of 1st-place training could not be verified in any inspected comment thread and is deliberately not cited [claim:compute-span-01][claim:gaps-01].

## Bounded lesson

The bounded lesson [claim:lesson-01]: for a detection task with undisclosed test prompts and generators, the documented winners show three transferable moves — (a) substitute host disclosure with data diversity (many generators, varied decoding, in-domain corpus adaptation), (b) distrust raw public-LB ranks when the test split is structured and validate with prompt-aware splits, and (c) on a runtime-weighted CPU-only track, small measured ablations can buy large runtime savings at tiny score cost. A participant could test (a) and (b) cheaply at small scale before committing to the winning compute budget; a disconfirming experiment for (a) is to train the same baseline with and without generated positives and check whether the reported gains replicate on a prompt-grouped split.

The lesson is bounded: (a) depends on generation compute (external multi-GPU for 1st place; A6000s for 2nd) and on proprietary-LLM access whose compliance is unresolved here [claim:rules-ambiguity-01]; (b) and (c) are budget-agnostic in principle but their measured sizes come from author-reported values that were not reproduced; and the efficiency record's public/private divergence (">0.956" public vs 0.902804 notebook private) shows how little a public-LB position can be trusted on this prompt-split design. Competition-specific ingredients — the specific datamix recipes, the 4096-token custom vocabulary, the exact UMAP clipping bounds, the Bayes-optimized CatBoost parameters — are implementation details, not transferable methods. Related canonical practices are linked for reading: [fold-scheme comparability](/practices/fold-scheme-comparability/) and [compute planning](/practices/compute-resource-planning/). Evidence-registry integration specific to undisclosed-generator detection remains future work.

## Sources, gaps, and corrections

Registered sources (all inspected 2026-12-06): the official [overview](https://www.kaggle.com/competitions/llm-detect-ai-generated-text/overview), [data](https://www.kaggle.com/competitions/llm-detect-ai-generated-text/data), [Efficiency Prize Evaluation](https://www.kaggle.com/competitions/llm-detect-ai-generated-text/overview/efficiency-prize-evaluation), and [leaderboard](https://www.kaggle.com/competitions/llm-detect-ai-generated-text/leaderboard) pages — all `accessible`, content reviewed; the [1st-place write-up](https://www.kaggle.com/competitions/llm-detect-ai-generated-text/writeups/comprehensive-1st-place-write-up), [Raja Biswas's summary discussion](https://www.kaggle.com/competitions/llm-detect-ai-generated-text/discussion/470121), [Nicholas Broad's PERSUADE-match thread](https://www.kaggle.com/competitions/llm-detect-ai-generated-text/discussion/452172), the [2nd-place write-up](https://www.kaggle.com/competitions/llm-detect-ai-generated-text/writeups/guanshuo-xu-2nd-place-solution-with-code-and-data), [3rd-place write-up](https://www.kaggle.com/competitions/llm-detect-ai-generated-text/writeups/nlp-team-3rd-place-solution), and [efficiency-track write-up](https://www.kaggle.com/competitions/llm-detect-ai-generated-text/writeups/beat-tfidf-3rd-place-efficiency-prize-simple-solut) — all `accessible`; the [1st-place GitHub repository](https://github.com/rbiswasfc/llm-detect-ai) (MIT, pinned commit 1e82418d) — `accessible` via the GitHub API and raw.githubusercontent.com; and the notebooks [r100-ensemble](https://www.kaggle.com/code/nbroad/r100-ensemble), [daigt-2nd-place](https://www.kaggle.com/code/wowfattie/daigt-2nd-place), [llm-daig-3rd-place-solution](https://www.kaggle.com/code/evgeniimaslov2/llm-daig-3rd-place-solution), [v69-957-0-955-phrases-are-keys](https://www.kaggle.com/code/chg0901/v69-957-0-955-phrases-are-keys), [0-960-phrases-are-keys](https://www.kaggle.com/code/hubert101/0-960-phrases-are-keys), and the host [Efficiency Leaderboard](https://www.kaggle.com/code/ryanholbrook/detect-llm-text-efficiency-lb), plus the datasets [ai-mix-v26](https://www.kaggle.com/datasets/conjuring92/ai-mix-v26) and [daigtpretraindata](https://www.kaggle.com/datasets/wowfattie/daigtpretraindata) — all `accessible`, inspected as page metadata or rendered content; notebook cells were client-rendered and not read. Kaggle pages were read through the r.jina.ai rendering proxy.

### Gaps and unresolved questions

- The Efficiency Leaderboard notebook's standings table did not render in the 2026-12-06 snapshot (re-checked 2026-12-07: still client-rendered and absent), so the Efficiency-track 3rd place rank is author-reported and no official efficiency standings corroborate it [claim:gaps-01].
- The rank-1 team's leaderboard display name rendered only as emoji (confirmed still emoji-only on the 2026-12-07 re-fetch); the three identified members come from the write-ups and discussion posts, and the write-up is team-authored [claim:gaps-01].
- Two pinned notebooks display private scores slightly different from the leaderboard (0.987402 vs 0.987824; 0.975009 vs 0.974994), and the efficiency notebook displays 0.902804 against a write-up public figure "above 0.956"; none is reconciled in the inspected sources.
- Runtime figures are unreconciled across sources: 37m 20s notebook vs ~6-hour best-submission comment; 8-minute write-up vs 41-second notebook run (logged "failure"); >2-hour baseline statement vs the hubert101 notebook's 1m 40s GPU render.
- An audit lead attributing 50-150 hours per person of 1st-place training could not be located in any inspected comment thread and is not cited; the verifiable compute facts are the GitHub README's external rented instances and per-run times, and the authors' ~6-hour notebook comment.
- Rules/compliance ambiguity: no official ruling on whether self-generated training data (including proprietary-LLM outputs) had to be made public appears in the inspected comment threads; the code requirement's external-data clause does not explicitly address team-generated data [claim:rules-ambiguity-01].
- The hosts never revealed the test generative models, and the data page leaves it open whether source texts were provided to the generating LLMs; the test prompt set is community-identified, not host-confirmed [claim:prompt-structure-01].
- Ranks 4+ on the main leaderboard are unregistered (the 2026-12-06 snapshot also dropped ranks 13 and 29; the author-observed 2026-12-07 re-fetch rendered them), and the 2nd- and 3rd-place teams have guide-level claims only, not solution records; discussion 453410 (test-prompt identification) was not separately fetched.
- All ablation deltas and per-model scores are author-reported; nothing in this guide reproduces them.

This record was published after exact-head independent review required by docs/editorial-workflow.md; reviewer identity and date are recorded in the frontmatter. No material corrections are known.