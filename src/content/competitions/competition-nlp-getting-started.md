---
{
  "schema_version": 1,
  "id": "competition-nlp-getting-started",
  "status": "published",
  "title": "Disaster Tweets: fit text features after splitting",
  "summary": "Compare two primary text workflows on validation protocol, techniques, reported results and resource scope, audit vocabulary fitting and F1, then run a small unigram-versus-word-pair experiment.",
  "short_summary": "Two text-classification workflows compared on validation, F1, and resource scope, plus a unigram-versus-word-pair experiment.",
  "reviewed_by": "review-nlp subagent qwen4-35b-a3b (policy-named Claude Sonnet unavailable)",
  "reviewed_at": "2026-12-05",
  "learning_goals": [
    "Fit vocabulary and text statistics only on training rows.",
    "Interpret positive-class F1 through false positives and negatives.",
    "Separate a representation change from budget and split changes."
  ],
  "meta_kaggle_id": "17777",
  "kaggle_bible_completeness_level": 3,
  "kaggle_bible_completeness_label": "full-guide",
  "editorial_status": "published",
  "slug": "nlp-getting-started",
  "kaggle_slug": "nlp-getting-started",
  "competition_url": "https://www.kaggle.com/competitions/nlp-getting-started",
  "end_date": null,
  "coverage": "reviewed",
  "modalities": [
    "text"
  ],
  "tasks": [
    "binary-classification"
  ],
  "dataset_characteristics": [
    "sparse",
    "small-labeled-set"
  ],
  "metrics": [
    {
      "id": "f1",
      "name": "Positive-class F1",
      "direction": "maximize",
      "aggregation": "2TP / (2TP + FP + FN)",
      "source_id": "source-nlp-official"
    }
  ],
  "solution_ids": [
    "solution-nlp-krause",
    "solution-nlp-gehad"
  ],
  "practice_ids": [
    "practice-model-comparison",
    "practice-leakage-boundaries"
  ],
  "source_ids": [
    "source-nlp-official",
    "source-nlp-krause",
    "source-nlp-gehad"
  ],
  "claims": [
    {
      "id": "task-01",
      "statement": "Disaster Tweets asks whether tweet text refers to a real disaster and evaluates positive-class F1.",
      "kind": "source-reported",
      "evidence": [
        {
          "source_id": "source-nlp-official",
          "locator": "Official evaluation and target description",
          "support_summary": "Binary target distinguishes real disasters; evaluation uses F1."
        }
      ],
      "supports_claim_refs": [],
      "reproduction_ids": [],
      "conditions": "Official Getting Started task.",
      "limitations": "F1 depends on false positives and false negatives; it is not accuracy or a semantic-understanding guarantee."
    },
    {
      "id": "experiment-01",
      "statement": "Compare a training-only unigram Naive Bayes model with one change: add adjacent word-pair counts, keeping folds and positive-class F1 fixed.",
      "kind": "editorial-inference",
      "evidence": [],
      "supports_claim_refs": [
        "solution-nlp-krause#validation-01",
        "solution-nlp-gehad#validation-01"
      ],
      "reproduction_ids": [],
      "conditions": "Original standard-library lab; vocabulary and class token counts fit only training rows.",
      "limitations": "The generated template fixture and Naive Bayes lab reproduce neither author TF-IDF/transformer pipeline nor competition performance."
    },
    {
      "id": "data-01",
      "statement": "Both inspected notebooks load the official 7,613-row training file with a class balance of roughly 57% non-disaster to 43% disaster; krauseannelize works from a two-column (text, target) copy with no missing values, while gehad-abdulaziz loads the five-column official file from a Kaggle input path (keyword missing in 61 rows, location in 2,533 rows per the notebook's df.info output) and drops keyword, location and id before modeling.",
      "kind": "source-reported",
      "evidence": [
        {
          "source_id": "source-nlp-krause",
          "locator": "Data Loading & Inspection cells (train shape (7613, 2), null check, value_counts output)",
          "support_summary": "The notebook prints the two-column frame shape, no missing values, and the 57/43 class split."
        },
        {
          "source_id": "source-nlp-gehad",
          "locator": "Load & Explore cells (df.info output; drop of keyword/location/id)",
          "support_summary": "The notebook prints the five-column frame info with 7,552 non-null keyword and 5,080 non-null location values, then drops the unused columns."
        }
      ],
      "supports_claim_refs": [],
      "reproduction_ids": [],
      "conditions": "Author-reported outputs at the pinned revisions; not rerun for this guide.",
      "limitations": "The two notebooks scope the columns differently, so the loaded frames are not identical; neither author reruns the other's file preparation."
    },
    {
      "id": "krause-results-01",
      "statement": "krauseannelize's pinned notebook reports author-run holdout results only: logistic-regression disaster F1 0.77 (accuracy 0.82), LinearSVC F1 0.76 (accuracy 0.80), and a tuned logistic-regression F1 0.78 (accuracy 0.83) on one 20% stratified seed-42 holdout of 1,523 tweets; no Kaggle leaderboard score or rank appears anywhere in the notebook.",
      "kind": "source-reported",
      "evidence": [
        {
          "source_id": "source-nlp-krause",
          "locator": "Model Evaluation classification_report outputs; Hyperparameter Tuning tuned classification_report",
          "support_summary": "The executed notebook prints all three reports; no leaderboard cell or score exists."
        }
      ],
      "supports_claim_refs": [],
      "reproduction_ids": [],
      "conditions": "Author-reported values at the pinned revision; not rerun for this guide.",
      "limitations": "Single-holdout measurements; the two baselines share one split, so their difference is not an isolated model-family ablation."
    },
    {
      "id": "gehad-results-01",
      "statement": "gehad-abdulaziz's pinned notebook reports TF-IDF/logistic-regression holdout F1 of 0.7647 untuned and 0.7752 after grid search, and a DistilBERT validation F1 of 0.9441; no Kaggle leaderboard score or rank appears, although a submission file is generated from the test set.",
      "kind": "source-reported",
      "evidence": [
        {
          "source_id": "source-nlp-gehad",
          "locator": "Baseline Results and Optimized Results outputs; VALIDATION RESULTS output; submission-file cell",
          "support_summary": "The executed notebook prints both classical reports and the transformer validation score; the submission cell writes test predictions but records no score."
        }
      ],
      "supports_claim_refs": [],
      "reproduction_ids": [],
      "conditions": "Author-reported values at the pinned revision; not rerun for this guide.",
      "limitations": "The DistilBERT number comes from a different evaluation boundary (see gehad-boundary-01) and is not comparable to the classical figures."
    },
    {
      "id": "gehad-boundary-01",
      "statement": "In gehad-abdulaziz's notebook, the DistilBERT fine-tuning set is rebuilt from the full text/target columns, so the 1,523-row validation holdout is part of transformer training; the 0.9441 validation F1 is therefore measured on rows the model trained on, while the 0.7752 TF-IDF figure is measured on rows excluded from training.",
      "kind": "source-reported",
      "evidence": [
        {
          "source_id": "source-nlp-gehad",
          "locator": "Tokenization cell (X_train = X.tolist(); y_train = y.tolist()); Creating PyTorch Dataset cell; Making Predictions on Validation Set cell",
          "support_summary": "The pinned code order shows the full columns entering the fine-tuning dataset and the holdout being scored afterwards."
        }
      ],
      "supports_claim_refs": [
        "solution-nlp-gehad#transformer-eval-boundary-01"
      ],
      "reproduction_ids": [],
      "conditions": "Describes the pinned code order only; nothing was rerun to quantify the effect.",
      "limitations": "The author does not flag the overlap; the finding is a code-order observation, not a measured inflation."
    },
    {
      "id": "comparison-01",
      "statement": "The two authors' F1 values cannot be ranked against each other overall, but their classical numbers are the closest like-for-like pair in these sources: both use an 80/20 target-stratified seed-42 split of the same official training file with the vectorizer fitted after the split, so — given sklearn's seeded permutation depends only on sample count, seed and stratification labels — their holdout partitions are identical even though their feature pipelines and tuning budgets differ; the DistilBERT number comes from a different evaluation boundary because its holdout rows were included in fine-tuning.",
      "kind": "editorial-inference",
      "evidence": [],
      "supports_claim_refs": [
        "solution-nlp-krause#validation-01",
        "solution-nlp-krause#baseline-results-01",
        "solution-nlp-krause#tuning-01",
        "solution-nlp-gehad#validation-01",
        "solution-nlp-gehad#classical-result-01",
        "solution-nlp-gehad#transformer-result-01",
        "solution-nlp-gehad#transformer-eval-boundary-01"
      ],
      "reproduction_ids": [],
      "conditions": "Editorial reading of the two pinned code paths at the revisions registered in source_ids; assumes both notebooks' training frames follow the official train.csv row order (both display the same first rows and 7,613-row count).",
      "limitations": "Identical splits do not make the pipelines equivalent: preprocessing, vocabulary settings and tuning budgets differ, and neither holdout is a multi-fold estimate."
    },
    {
      "id": "decisive-01",
      "statement": "The best-supported practices in these sources are procedural rather than architectural: both classical pipelines fit TF-IDF only on training rows — krauseannelize states the order explicitly as leakage prevention, and gehad-abdulaziz's Pipeline does it structurally — and both keep five-fold F1 selection inside the training rows; model-family and representation choices (LinearSVC versus logistic regression, lemmatization and stop-word removal, vocabulary caps, DistilBERT versus TF-IDF) are present but never isolated by an ablation on a shared split.",
      "kind": "editorial-inference",
      "evidence": [],
      "supports_claim_refs": [
        "solution-nlp-krause#validation-01",
        "solution-nlp-krause#preprocessing-01",
        "solution-nlp-gehad#validation-01",
        "solution-nlp-gehad#classical-result-01"
      ],
      "reproduction_ids": [],
      "conditions": "Synthesis of the two pinned sources; contrasts documented protocols and reported outputs, not measured performance.",
      "limitations": "Neither pipeline was executed; the claim says what each source documents, not which technique produces better predictions."
    },
    {
      "id": "unsuccessful-survey-01",
      "statement": "Only one unsuccessful direction is documented across the two notebooks: krauseannelize's tuning grid considered word-pair features but the best parameters select unigrams, and the author states bigrams did not add value for this dataset; gehad-abdulaziz's notebook records no failed or abandoned modeling run with a reported outcome, although it imports Naive Bayes, random forest, LinearSVC, CountVectorizer, Porter stemming and WordNet lemmatization without using or reporting them.",
      "kind": "source-reported",
      "evidence": [
        {
          "source_id": "source-nlp-krause",
          "locator": "param_grid ngram_range [(1,1),(1,2)]; best_params_ output; Hyperparameter Tuning interpretation ('bigrams did not add value for this dataset'); Limitations section",
          "support_summary": "The author records the word-pair option losing in the grid and lists the bag-of-words limits."
        },
        {
          "source_id": "source-nlp-gehad",
          "locator": "Library-import cell (unused MultinomialNB, RandomForestClassifier, LinearSVC, CountVectorizer, PorterStemmer, WordNetLemmatizer); Sections 4–6 show only baseline, tuned and transformer runs with outputs",
          "support_summary": "No failure or abandoned run is reported; the extra libraries appear only as imports."
        }
      ],
      "supports_claim_refs": [],
      "reproduction_ids": [],
      "conditions": "Observations about the two pinned notebooks at their registered revisions.",
      "limitations": "Absence of a documented failure is not evidence that no attempts failed; the survey covers only what the sources record."
    },
    {
      "id": "compute-01",
      "statement": "Neither source establishes resource scope: both solution records keep hardware, memory and runtime unknown; the only compute hints are krauseannelize's sklearn-only stack with a parallel (n_jobs=-1) 120-fit grid search, and gehad-abdulaziz's transformer run on a reported CUDA device with fp16 inside a Kaggle notebook session (torch 2.8.0+cu126, transformers 4.57.1, Python 3.12), without accelerator model, count or wall-time measurements.",
      "kind": "editorial-inference",
      "evidence": [],
      "supports_claim_refs": [
        "solution-nlp-krause#tuning-01",
        "solution-nlp-gehad#transformer-config-01"
      ],
      "reproduction_ids": [],
      "conditions": "Synthesis of the two pinned sources; environment strings are the notebooks' own outputs.",
      "limitations": "No resource measurement was taken or reproduced; hardware class, wall time and memory remain unknown for both workflows."
    },
    {
      "id": "transfer-01",
      "statement": "The transferable lesson is procedural: fit every data-dependent step after the split, keep selection inside training rows, compare a representation change on one frozen split and metric, and treat a number whose evaluation rows were trained on as no evidence; it does not transfer as a claim that TF-IDF beats DistilBERT or vice versa, that bigrams never help, or that either author's local F1 predicts a leaderboard result.",
      "kind": "editorial-inference",
      "evidence": [],
      "supports_claim_refs": [
        "solution-nlp-krause#preprocessing-01",
        "solution-nlp-krause#bigram-negative-01",
        "solution-nlp-gehad#classical-result-01",
        "solution-nlp-gehad#transformer-eval-boundary-01"
      ],
      "reproduction_ids": [],
      "conditions": "Editorial synthesis for a small binary text-classification task with a fixed training file and a stated prediction boundary.",
      "limitations": "No reproduction, leaderboard match or cross-competition transfer was established."
    }
  ],
  "learning_card": {
    "outcome": "Compare unigram and word-pair rules on the same text folds and explain validation errors and language-shift limits.",
    "prerequisites": [
      "Read binary labels and understand simple token counts and precision/recall."
    ],
    "actual_data_access": {
      "instructions": "For actual-data work, obtain authorized train.csv from the official data page. Sign-in and rule acceptance may be required. Competition data is not bundled.",
      "url": "https://www.kaggle.com/competitions/nlp-getting-started/data"
    }
  }
}
---

# Disaster Tweets: fit text features after splitting

The task is binary real-disaster classification and the official metric is positive-class F1. [claim:task-01] This comparative guide inspects two independent author workflows — krauseannelize's TF-IDF linear baselines and gehad-abdulaziz's TF-IDF-plus-DistilBERT tutorial — on validation protocol, techniques, reported results and resource scope, and pairs that comparison with one original bounded exercise. Labels throughout distinguish source-reported values, reproduced results (none for these solutions), and editorial inference.

## At a glance

**Decision summary.** Both classical protocols share one recipe — an 80/20 target-stratified seed-42 split of the same official 7,613-row training file, with the vectorizer fitted after the split — so their holdout numbers are the closest like-for-like pair in these sources, and they land in a narrow band: 0.77–0.78 disaster F1 for krauseannelize versus 0.7647–0.7752 for gehad-abdulaziz. [claim:comparison-01] Neither tutorial establishes a winning model family, and neither reports a leaderboard score; the only large number in either notebook — gehad-abdulaziz's 0.9441 DistilBERT F1 — is measured on holdout rows that its own fine-tuning code includes, so it is not comparable evidence of a representation gain. [claim:gehad-boundary-01] The better-supported lesson here is validation discipline rather than a model choice: fit every data-dependent step after the split, and treat any number whose evaluation rows were trained on as no evidence at all. [claim:transfer-01]

**Coverage.** Two independently authored tutorials are reviewed at pinned revisions: [krauseannelize's notebook](https://github.com/krauseannelize/nlp-disaster-tweets/blob/ef6f3cc32f4707b57f5bdee2c1183eaf6fd52834/notebooks/01-disaster-tweets.ipynb) and [gehad-abdulaziz's notebook](https://github.com/gehad-abdulaziz/Natural-Language-Processing-with-Disaster-Tweets/blob/c931353741066cfc5edfb49bd90f0662584c99e5/natural-language-processing-with-disaster-tweets%20-With%20Gradio.ipynb), both re-inspected on 2026-12-05. Neither is a winning entry. Missing: verified leaderboard placement, a shared-budget representation comparison, resource measurements, and any Kaggle Bible reproduction of either solution. These are readable original tutorials, not verified winning entries; the source-reported values below carry the authors' own splits and metric labels, and nothing in this guide is marked reproduced.

## Suggested first experiment

[Run the word-pair exercise](/exercises/#exercise-nlp-word-pairs). Compare a training-only unigram Naive Bayes baseline with one change: add adjacent word pairs. Hold five stratified folds, seed and positive-class F1 constant. [claim:experiment-01] The default generated text is an openly inspectable teaching fixture; repeated templates make its score unsuitable as a realistic NLP benchmark. Examine errors and retain regressions before choosing the next change.

## Actual-data package status

A separate [private-input package setup](https://github.com/natgurlain/kaggle-bible/blob/main/docs/nlp-actual-data-setup.md) is a draft blocked candidate for [#71](https://github.com/natgurlain/kaggle-bible/issues/71). It preserves the same-fold unigram versus adjacent-word-pair comparison and keeps raw text and local error inspection private. Authorized competition files were obtained on 2026-10-26, but the runner rejected the official training file: some texts collide after token normalization, and the package refuses to deduplicate silently. No result exists; the next step is a documented duplicate-aware input policy. Exact normalized duplicates reject without silent deletion; near-duplicate and grouped-template leakage remain limitations. Generated software checks do not satisfy actual-data acceptance.

## Problem, data, and evaluation

Predict whether text refers to a real disaster. F1 combines positive-class precision and recall rather than overall accuracy. [claim:task-01] Both inspected notebooks load the official 7,613-row training file, with a class balance of roughly 57% non-disaster to 43% disaster; the two authors scope the columns differently, and neither notebook reruns the other's preparation. [claim:data-01] The exercise reads id,text,target from an authorized CSV; keyword and location are intentionally unused. It does not distribute competition tweets, obtain pretrained weights or submit predictions. Read current access and participation rules on Kaggle before obtaining official data.

## Validation strategy

Both inspected classical pipelines split 80/20 with target stratification and seed 42 on the same official training file and fit text features after splitting. [View evidence](#evidence-solution-nlp-krause-validation-01) [View evidence](#evidence-solution-nlp-gehad-validation-01) Because sklearn's seeded permutation depends only on sample count, seed and stratification labels, the two holdout partitions are identical even though the feature pipelines differ. [claim:comparison-01] A Pipeline protects fitted vocabulary inside CV; it does not itself protect duplicate tweets, shared entities or a repeatedly inspected holdout. The DistilBERT path breaks the same boundary from the other side: the notebook's tokenization cell reassigns the full text and target columns to the training frame, so the 1,523-row holdout enters transformer training and the reported 0.9441 validation F1 is measured on rows the model trained on. [claim:gehad-boundary-01] The original lab rejects exact normalized duplicate texts rather than silently distributing them between folds. Near-duplicates and temporal/entity transfer remain unresolved. Reader competition CSVs may require a separately documented grouping/deduplication decision before the lab accepts them.

## Top-solution comparison

| Workflow | Validation | Reported result | Resource scope |
| --- | --- | --- | --- |
| krauseannelize: TF-IDF + logistic regression / LinearSVC | 80/20 stratified seed-42 holdout; 24-candidate five-fold F1 grid on training rows; holdout evaluated once after selection | holdout disaster F1 0.77 (baseline LR), 0.76 (LinearSVC), 0.78 (tuned); no leaderboard score | unknown (sklearn-only stack; parallel 120-fit grid) |
| gehad-abdulaziz: TF-IDF + logistic regression, then DistilBERT | same split recipe for the classical path; transformer evaluated on holdout rows included in its fine-tuning data | classical holdout F1 0.7647 → 0.7752; DistilBERT "validation" F1 0.9441 (not comparable); no leaderboard score | Kaggle session on a reported CUDA device; accelerator model, count and timing unknown |

[claim:comparison-01] [claim:krause-results-01] [claim:gehad-results-01] The classical rows are the closest like-for-like comparison in these sources: same official file, same split recipe, identical holdout partition. The remaining differences are the feature pipelines (custom cleaning plus default TF-IDF versus vectorizer stop words and a 10,000-word cap) and the tuning budgets (24 candidates versus 9). The transformer row is not part of that comparison: its number comes from a different evaluation boundary, and no shared tuning budget or leaderboard record connects it to either classical row. No record establishes a winning architecture; treat every figure as a study hypothesis and audit each split and preprocessing order before reuse.

## Decisive techniques and evidence

[claim:decisive-01] The techniques with the strongest support in these sources are procedural, not architectural. Both classical pipelines fit TF-IDF only on training rows — krauseannelize states the order explicitly as leakage prevention, and gehad-abdulaziz's Pipeline does it structurally — and both keep five-fold F1 selection inside the training rows. [View evidence](#evidence-solution-nlp-krause-validation-01) [View evidence](#evidence-solution-nlp-gehad-validation-01) Model-family and representation choices — LinearSVC versus logistic regression, lemmatization and stop-word removal, vocabulary caps, DistilBERT versus TF-IDF — are present but never isolated by an ablation on a shared split, so none can be called decisive here. The one documented negative result is krauseannelize's word-pair finding: the grid considered bigrams, the best parameters select unigrams, and the author reports that bigrams did not add value for this dataset. [View evidence](#evidence-solution-nlp-krause-bigram-negative-01)

## Unsuccessful approaches

[claim:unsuccessful-survey-01] Only one unsuccessful direction is documented across the two notebooks. krauseannelize's tuning grid included word-pair features (ngram_range=(1,2)), but the best parameters select unigrams only, and the author states bigrams did not add value for this dataset; the same notebook's Limitations section adds that the bag-of-words view ignores word order, that sarcasm and ambiguity defeat the models, and that the dataset is small and imbalanced. [View evidence](#evidence-solution-nlp-krause-bigram-negative-01) gehad-abdulaziz's notebook records no failed or abandoned run with a reported outcome — the extra model and preprocessing imports (Naive Bayes, random forest, LinearSVC, CountVectorizer, stemming, lemmatization) appear once each and are never used or reported — so there is no unsuccessful attempt to transfer from that source, which is itself a gap rather than evidence of a clean sweep.

## Compute and reproduction

[claim:compute-01] Neither source establishes resource scope, and both solution records keep hardware, memory and runtime unknown. The only compute hints are krauseannelize's sklearn-only stack with a parallel (n_jobs=-1) 120-fit grid search, and gehad-abdulaziz's transformer run on a reported CUDA device with fp16 inside a Kaggle notebook session (torch 2.8.0+cu126, transformers 4.57.1, Python 3.12), without accelerator model, count or wall-time measurements. [View evidence](#evidence-solution-nlp-gehad-transformer-config-01) Both pinned notebooks carry executed outputs from the authors' own machines — krauseannelize's from a macOS user environment with NLTK downloads, gehad-abdulaziz's from a Kaggle run dated 2026-02-12 — and neither notebook was executed for this guide. Code availability was re-checked on 2026-12-05; dependency compatibility, original data rights and exact outputs remain unverified, and no reproduction record exists for either solution.

## Transferable lessons and limits

[claim:transfer-01] **What transfers.** The procedural lesson: fit every data-dependent step — vocabulary, counts, class weights, preprocessing statistics — after the split; keep model and feature selection inside training rows; compare a representation change on one frozen split with one recorded metric before believing any gain; and treat a score whose evaluation rows were trained on as no evidence. This applies when a small binary text-classification task has a fixed training file and a stated prediction boundary — the situation both tutorials face. The [model comparison practice](/practices/model-comparison/) covers the comparison half directly: both Disaster Tweets sources compare model families under mixed protocols, which is exactly the failure mode that practice warns about. The [leakage and fit boundaries practice](/practices/leakage-fit-boundaries/) covers the boundary half: krauseannelize's split-before-fit order is its worked counterexample. **What does not transfer.** The DistilBERT number cannot be read as a representation gain (its holdout rows were in its training data); the bigram result is one negative finding under one vocabulary cap and preprocessing stack; neither author's local F1 predicts a leaderboard result; and no source establishes that any technique helps on other text data.

## Sources, gaps, and corrections

Three sources are registered: the official competition page (task and metric) and the two pinned notebooks, both re-inspected on 2026-12-05 after the 2026-09-30 inspection and still accessible (krauseannelize at revision ef6f3cc, gehad-abdulaziz at c931353). Neither source implementation was executed here. **Gaps:** no verified leaderboard placement or rank, no shared-budget representation comparison, no resource measurements, no completed reproduction of either solution, and no documented unsuccessful attempts in gehad-abdulaziz's notebook. **Correction note:** this update replaces the guide's previous one-directional link to the validation-checks practice — whose evidence registry does not include this competition's claims — with two practices whose registries do resolve here, so every linked practice now points back at evidence from these sources. Full current rules were not re-inspected; refer to Kaggle before entering. Linking an author repository does not imply permission to copy its code or redistribute its data.

## Unresolved questions

- Does a duplicate-group or chronological split reverse a text-model comparison?
- Can the authors' representation variants be compared with the same tuning budget and an untouched final holdout?
- Would a rerun of gehad-abdulaziz's transformer path on the untouched holdout change its ranking against the TF-IDF baselines — and by how much?
- Does the classical pipeline's advantage survive entity- or time-held-out splits, where vocabulary and hashtag signal shift?
- Supply the exact source locator, authorized data scope and execution receipt for a correction or new experiment.