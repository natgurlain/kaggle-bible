---
# Competition guide — see templates/competition.md and docs/content-model.md.
# Authored by the author-hm-batch5 subagent on 2026-12-07 from live
# source inspection. Published after exact-head independent review per
# docs/editorial-workflow.md; reviewer identity and date are recorded in the
# frontmatter below.
schema_version: 1
id: competition-h-and-m-personalized-fashion-recommendations
slug: h-and-m-personalized-fashion-recommendations
status: published
title: "H&M Personalized Fashion Recommendations: candidate-generation + GBDT ranking where recall coverage, postal-code popularity and ensemble scale decided the top"
summary: >-
  An evidence map of the H&M Personalized Fashion Recommendations competition
  (Feb-May 2022, closed, Featured, $50,000 across 6 prizes): predict up to 12
  article_ids each customer will buy in the 7-day window after the training
  data, scored on MAP@12. All three reviewed top teams converged on a
  two-stage candidate-generation (recall) + GBDT-ranking pipeline, but they
  separated on recall coverage and candidate-set design: first place made
  candidate generation "the key" and ensembled 5 LightGBM + 7 CatBoost over
  ~100 candidates; second place relied on popularity and postal-code-grouped
  counters plus a two-stage LightGBM and a Rust feature-engineering framework;
  third place attributed its largest gains to recall-strategy features
  (0.02855 -> 0.03262) and a BPR user2item similarity feature (0.03363 ->
  0.03510), then averaged 16 GBDT models. Deep learning was documented as not
  working by the second place, and the first place found image/text features
  unhelpful for ranking. Verified final private scores are tight (0.03792 /
  0.03741 / 0.03623 for ranks 1-3), so adjacent-rank gaps cannot be read as
  model-quality differences.
short_summary: "H&M fashion recommendations under MAP@12: two-stage candidate generation, popularity signals, and GBDT ranking ensembles."
learning_card:
  outcome: "Explain how the top H&M teams converged on candidate-generation + GBDT ranking while separating on recall coverage, postal-code popularity counters, and ensemble scale — and why deep-learning rankers and image/text features did not reach the final systems."
  prerequisites:
    - "Understand candidate generation (recall) and learning-to-rank, gradient-boosted decision trees, and collaborative-filtering / matrix-factorization similarity features."
  actual_data_access:
    instructions: "For actual-data work, obtain authorized transactions_train.csv, customers.csv, articles.csv and images from the official data page. Sign-in and competition-rule acceptance are required; the data page gates the files behind rule acceptance. Competition data is not bundled. No executed project is published here."
    url: https://www.kaggle.com/competitions/h-and-m-personalized-fashion-recommendations/data
learning_goals:
  - "Treat candidate generation (recall) as a first-class lever: measure HitNum/candidate coverage before tuning the ranker."
  - "Compare recall strategies (popularity, attribute-grouped counters, cooccurrence, graph/embedding similarity) before committing compute to the ranking stage."
  - "Use a temporal holdout that mimics the 7-day test window, and check CV-LB correlation before trusting local scores."
  - "Separate ensemble-scale and recall-coverage differences when comparing tightly packed leaderboard scores."
  - "Check whether image/text/deep-learning components earn a place in the ranker, or only in recall/candidate features, before reusing them."
reviewed_by: review-hm-204 subagent qwen4-35b-a3b
reviewed_at: '2026-12-07'
meta_kaggle_id: "31254"
kaggle_bible_completeness_level: 2
kaggle_bible_completeness_label: evidence-map
editorial_status: published
kaggle_slug: h-and-m-personalized-fashion-recommendations
competition_url: "https://www.kaggle.com/competitions/h-and-m-personalized-fashion-recommendations"
end_date: "2022-05-09"
coverage: reviewed
modalities:
  - tabular
  - text
  - image
tasks:
  - ranking
  - retrieval
dataset_characteristics:
  - temporal
  - grouped-entities
  - high-cardinality
  - imbalanced
metrics:
  - id: map-at-12
    name: "Mean Average Precision @ 12 (MAP@12)"
    direction: maximize
    aggregation: >-
      Per the official Evaluation prose: for each customer, average precision
      is computed over up to 12 predicted article_ids, then averaged over all
      customers (U). MAP@12 = (1/U) * sum over customers of (1/min(m,12)) *
      sum over k=1..min(n,12) of P(k)*rel(k), where P(k) is precision at
      cutoff k, n is the number of predictions per customer, m is the number
      of ground-truth values per customer, and rel(k) is 1 if the item at rank
      k is relevant. There is no penalty for using the full 12 predictions, so
      predicting 12 items per customer is advantageous. The Kaggle metric tag
      renders the generic "MAP@{K}" with an Int32 K parameter while the
      Evaluation prose names MAP@12 specifically; the prose is treated as the
      metric definition. Winners were determined by private-leaderboard
      ranking of selected submissions.
    source_id: source-hm-official-overview
solution_ids:
  - solution-hm-1st
  - solution-hm-2nd
practice_ids:
  - practice-feature-families
  - practice-validation-checks
source_ids:
  - source-hm-official-overview
  - source-hm-official-overview-archived
  - source-hm-official-data
  - source-hm-official-rules
  - source-hm-official-api
  - source-hm-official-leaderboard-api
  - source-hm-official-leaderboard
  - source-hm-1st-writeup
  - source-hm-2nd-writeup
  - source-hm-3rd-writeup
  - source-hm-discovery-farid
claims:
  - id: task-01
    statement: >-
      The competition asked participants to predict, for each customer, up to
      12 article_ids that the customer will purchase in the 7-day period
      immediately after the training data ends. Predictions are required for
      every customer_id in the sample submission regardless of training
      purchase history, and customers who made no purchases during the test
      period are excluded from scoring. The official framing: H&M Group — a
      family of brands with 53 online markets and approximately 4,850 stores —
      invites product recommendations built from previous transactions plus
      customer and product metadata spanning garment type, customer age,
      product-description text, and garment images, with "no preconceptions on
      what information that may be useful".
    kind: source-reported
    evidence:
      - source_id: source-hm-official-overview
        locator: "Evaluation notes; Submission File"
        support_summary: "The Evaluation notes state predictions for all customer_id regardless of training purchases, exclusion of non-purchasing customers from scoring, and the submission format of up to 12 space-separated article_id labels for the 7-day period after training."
      - source_id: source-hm-official-data
        locator: "Dataset Description; NOTE"
        support_summary: "The data page states the 7-day prediction window, the exclusion of customers with no test-period purchase, and the requirement to predict for all customer_id values in the sample submission."
      - source_id: source-hm-official-overview-archived
        locator: "description"
        support_summary: "The archived host description gives the H&M Group framing (53 online markets, ~4,850 stores), the recommendation/sustainability motivation, the metadata scope (garment type, customer age, product-description text, garment images), and the no-preconceptions statement."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Closed competition ended 2022-05-09; format as documented at inspection."
    limitations: "The 53-markets / 4,850-stores figures come from the archived host description; the live proxy render did not expose the Description section."
  - id: metric-01
    statement: >-
      Submissions were evaluated on MAP@12 (maximize): per-customer average
      precision over up to 12 predicted article_ids, averaged over customers,
      with the formula MAP@12 = (1/U) * sum over customers of (1/min(m,12)) *
      sum over k=1..min(n,12) of P(k)*rel(k). U is the number of customers,
      P(k) the precision at cutoff k, n the number of predictions per customer,
      m the number of ground-truth values per customer, and rel(k) the relevant
      indicator. There is no penalty for using the full 12 predictions, so
      predicting 12 items per customer is advantageous.
    kind: source-reported
    evidence:
      - source_id: source-hm-official-overview
        locator: "Evaluation"
        support_summary: "The Evaluation section gives the MAP@12 formula and the three notes (all customer_id; non-purchasers excluded; no penalty for full 12 predictions)."
      - source_id: source-hm-official-overview-archived
        locator: "evaluation (postId 11169346)"
        support_summary: "The archived evaluation payload carries the same MAP@12 formula and notes."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "The Kaggle metric tag renders the generic 'MAP@{K}' with an Int32 K parameter (source-hm-official-api); the Evaluation prose names MAP@12 specifically and is treated as the metric definition."
    limitations: "The public/private test split percentage is not stated in any inspected source."
  - id: data-01
    statement: >-
      The official data set provides transactions_train.csv (the purchases each
      customer made on each date plus additional information; duplicate rows
      correspond to multiple purchases of the same item), customers.csv
      (metadata per customer_id), articles.csv (detailed metadata per
      article_id, rendered at 36.13 MB), images/ (a folder of garment images in
      subfolders starting with the first three digits of the article_id; not all
      article_id values have a corresponding image), and sample_submission.csv.
      The Data Explorer reported 34.56 GB across a 105k-file folder, and
      downloads are gated behind acceptance of the competition rules.
    kind: source-reported
    evidence:
      - source_id: source-hm-official-data
        locator: "Dataset Description; Files; Data Explorer"
        support_summary: "The data page lists the five dataset components with the duplicate-row note, the images subfolder convention, the 36.13 MB articles.csv size, the rules-gated download, and the 34.56 GB / 105k-file Explorer figures."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "As rendered at inspection on 2026-12-07; no dataset was downloaded."
    limitations: "The Metadata/License section rendered without a visible value; individual file sizes for transactions_train.csv, customers.csv and sample_submission.csv were not rendered; the '39 columns' Summary line has no per-file scope rendered."
  - id: timeline-01
    statement: >-
      The competition ran from February 7, 2022 (start) to the May 9, 2022
      final submission deadline (11:59 PM UTC), with entry and team-merger
      deadlines on May 2, 2022. Total prizes were $50,000 across six tiers
      (1st $15,000; 2nd $10,000; 3rd $8,000; 4th $7,000; 5th $5,000; 6th
      $5,000). The sponsor was H&M Hennes & Mauritz GBC AB (Stockholm), hosted
      by Kaggle as a Featured Prediction Competition for H&M Group. The
      competition metadata API reported 2,952 teams, 3,759 competitors, 38,854
      submissions and 25,177 joined users; the final leaderboard is verified and
      the competition is locked.
    kind: source-reported
    evidence:
      - source_id: source-hm-official-overview-archived
        locator: "timeline; Prizes"
        support_summary: "The archived timeline gives the four dates (start Feb 7; entry and merger deadlines May 2; final submission May 9; all 11:59 PM UTC) and the archived Prizes page gives the six prize tiers totaling $50,000."
      - source_id: source-hm-official-rules
        locator: "Competition-Specific Terms"
        support_summary: "The rules page confirms the sponsor H&M Hennes & Mauritz GBC AB and the $50,000 total with the same six-tier split."
      - source_id: source-hm-official-api
        locator: "participation counts; reward; locked; finalLeaderboardHasBeenVerified"
        support_summary: "The competition API reports 2952 teams, 3759 competitors, 38854 submissions, 25177 joined users, reward USD 50000, finalLeaderboardHasBeenVerified true, and locked true."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Participation counts are API fields captured at inspection; the competition is closed with a locked state."
    limitations: "The archived overview's prize tiers and the rules page's tiers agree ($50,000, six tiers); the leaderboard API flags exactly the top six rows as inTheMoney, consistent with six prize tiers."
  - id: rules-01
    statement: >-
      Rules set a maximum team size of 5, 5 submissions per day, and up to 2
      final submissions for judging; winners were determined solely by
      private-leaderboard ranking (ties broken by the earlier submission).
      Submissions may not use hand labeling or human prediction of validation or
      test records. Publicly available external data was permitted only if
      equally accessible to all participants at no cost. Competition data was
      limited to non-commercial and academic-research use. Winners granted a
      non-exclusive license over their submission and source code; private code
      sharing during the competition period was prohibited, while public sharing
      on Kaggle was permitted under an OSI-approved permissive license.
    kind: source-reported
    evidence:
      - source_id: source-hm-official-rules
        locator: "Team Limits; Submission Limits; Section 5; Section 7.A; Section 7.C; Section 8; Section 9; Competition-Specific Terms"
        support_summary: "The rules page documents all of the listed limits, the private-leaderboard winner determination, the hand-labeling prohibition, the external-data public-and-free requirement, the non-commercial/academic data use, the non-exclusive winner license, and the private/public code-sharing terms."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Rules text as rendered at inspection (full ~32.2 KB render on 2026-12-07)."
    limitations: ""
  - id: final-01
    statement: >-
      The final private leaderboard (verified; competition locked) records rank
      1 senkin13 & 30CrMnSiA at 0.03792 (106 submissions), rank 2 hello world
      at 0.03741 (99), rank 3 sirius at 0.03623 (78), rank 4 Hongwei Zhang at
      0.03563 (89), rank 5 HAO at 0.03553 (103), and rank 6 Hard2Rec at 0.03529
      (148); exactly these top six rows carry inTheMoney. The rendered
      leaderboard page omitted several rows (including ranks 2 and 3) but its
      rank-1 row matches the API (0.03792, 106 entries, write-up link). Public
      order differs for two teams: sirius is public rank 4 (0.03544) and
      Hongwei Zhang public rank 3 (0.03555), swapping with their private order.
    kind: source-reported
    evidence:
      - source_id: source-hm-official-leaderboard-api
        locator: "Final private leaderboard rows 1-6; teams array; publicLeaderboard"
        support_summary: "The leaderboard API lists the six private rows with scores, submission counts and team names, flags exactly the top six as inTheMoney, and gives the public scores showing the sirius/Hongwei Zhang swap."
      - source_id: source-hm-official-leaderboard
        locator: "Rendered rows (rank 1 and exposed write-up links); omitted rows"
        support_summary: "The rendered page confirms rank 1 (senkin13 & 30CrMnSiA, 0.03792, 106 entries, write-up link) but omits ranks 2, 3, 5, 6 and others in the 2026-12-07 fetch."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Final closed-competition standings; the host verified the final leaderboard and the competition is locked."
    limitations: "The rendered leaderboard page is partial (rows 2, 3, 5, 6 and others omitted in the 2026-12-07 fetch); standings are taken from the complete API response, so the omission is a render gap, not a standings gap."
  - id: approach-1st-01
    statement: >-
      First place (senkin13 & 30CrMnSiA) combined various retrieval strategies,
      feature engineering and GBDT ranking, calling candidate generation the key
      lever. They generated recent popular items (fashion changes fast and has
      seasonality) and retrieved 100 candidates per user; cold-start items never
      ranked into the top 12 for lack of interaction information; ~50% of users
      had no transactions in the recent 3 months, prompting cumulative and
      recency features. Features were almost all user-item interactions (counts,
      time, mean/max/min aggregations, differences/ratios, and similarities
      including itemCF, word2vec and ProNE). Negatives were downsampled to
      1-2 million per week (seed 42). Best single LightGBM: cv 0.0441 / lb
      0.0367; the final ensemble trained 5 LightGBM and 7 CatBoost classifiers
      at lb 0.0371 (CatBoost much worse on LB). Engineering: TreeLite 2X
      inference, CatBoost-GPU 30X vs LightGBM-CPU, a feature store, and 28-group
      parallel multi-server inference. Hardware: a 128G-RAM/64-vcore/TITAN RTX
      desktop plus a 64G-RAM teammate desktop, renting 300G-RAM GCP instances and
      vast.ai GPU servers in the last week. Official final private 0.03792.
    kind: source-reported
    evidence:
      - source_id: source-hm-1st-writeup
        locator: "Overview; Retrieval; Ranking; Optimization; Machine"
        support_summary: "The write-up documents every element of this statement, including the candidate-generation framing, the HitNum@100 table, the feature-type table, the downsampling code, the 5+7 ensemble, the speedups, the 28-group inference, and the hardware/rental details."
      - source_id: source-hm-official-leaderboard-api
        locator: "Final private leaderboard row 1"
        support_summary: "The leaderboard API confirms rank 1 at 0.03792 for senkin13 & 30CrMnSiA."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Historical 2022 competition; the write-up's 'lb' figures are live-competition numbers without an explicit split label, aligning closely with the official public row 0.03716."
    limitations: "No isolated ablations separate candidate generation from feature engineering or ranking; no public code repository is published."
  - id: approach-2nd-01
    statement: >-
      Second place (hello world: wht1996 and Paweł Jankiewicz) combined two
      complementary pipelines. wht1996 abandoned itemCF recall after it
      underperformed direct popularity selection, recalled ~600 most popular
      products per user (recent top sellers plus top sellers under the user's
      historical section ids), used a first LightGBM (binary objective) to select
      130 candidates plus the user's historical purchases, then a second
      LightGBM (lambdarank objective) with richer feature groups; his reported
      progression was 0.0355 single -> 0.0362 with paweljankiewicz candidates ->
      0.0368 ensemble. paweljankiewicz built diverse recall strategies —
      popularity counters over customer-attribute combinations including
      postal_code ("boosted my score significantly"), article-attribute/history
      intersections across 1/3/7/30/90-day windows, MobileNet image similarities,
      basket and basket-to-basket cooccurrences, and random graph walks — with
      feature engineering written in Rust, plus streak features; he wrote a
      lambdarankmap objective for LGBMRanker (slightly better than
      lambdarank/NDCG), trained on 2-3 months of transactions with the last week
      to validate, ended with 1000 candidates per customer ("way too many"), and
      improved his single model from a >0.0340 plateau to 0.0348 with help. The
      team documented that several recbole deep learning models "weren't so
      good" and framed the task as partly predicting product availability per
      postal_code. Official final private 0.03741.
    kind: source-reported
    evidence:
      - source_id: source-hm-2nd-writeup
        locator: "wht1996 solution; @paweljankiewicz solution; How to improve; How we cooperated; comment thread"
        support_summary: "The write-up documents both members' pipelines, the feature groups, the recall strategies, the Rust framework, the lambdarankmap objective, the score progression, the recbole failure, the availability-per-postal-code framing, and the candidate exchange."
      - source_id: source-hm-official-leaderboard-api
        locator: "Final private leaderboard row 2; teams array"
        support_summary: "The leaderboard API confirms rank 2 at 0.03741 for hello world (members Paweł Jankiewicz and (⊙﹏⊙)/wht1996)."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Historical 2022 competition; the write-up's 'Leaderboard' figures are live-competition numbers without an explicit split label, aligning closely with the official public row 0.03683."
    limitations: "No isolated ablations; no public code repository is published; the write-up renders no posting date."
  - id: approach-3rd-01
    statement: >-
      Third place (sirius, solo) used candidate generation plus ranking, noting
      the pipeline was "very similar to others'". Two highlighted levers: (1)
      recall-strategy features — whether an article is recalled by strategy_name
      and its rank under that strategy, plus expanding candidates per user from
      dozens to hundreds — boosted LB 0.02855 -> 0.03262 (increasing recall num
      alone gave "very very poor" CV); (2) BPR matrix-factorization user2item
      similarity (trained per week on all pre-target-week transactions via the
      implicit library; BPR similarity AUC ~0.720 vs full ranking model ~0.806
      vs best other single feature ~0.680) boosted LB 0.03363 -> 0.03510. Recall
      strategies covered most popular items, recently purchased items, items
      relative to recent purchases, popular items under user attributes, and same
      prod_name items. Samples used pos:neg ~1:300 with downsampling to 30x
      positives and positives restricted to recalled items. The final model was
      the average score of 16 models across LightGBM, CatBoost and XGBoost with
      varied learning rate, max_depth and random seed. The author labels the
      quoted LB figures as single-model Private scores. Official final private
      0.03623.
    kind: source-reported
    evidence:
      - source_id: source-hm-3rd-writeup
        locator: "opening; highlighted levers; UPDATE 2022.05.15 (Recalling; Samples; Features; Models)"
        support_summary: "The write-up documents the candidate-generation + ranking framing, the two highlighted levers with their score jumps and AUC figures, the recall strategies, the sampling/downsampling, the feature list, and the 16-model average."
      - source_id: source-hm-official-leaderboard-api
        locator: "Final private leaderboard row 3"
        support_summary: "The leaderboard API confirms rank 3 at 0.03623 for sirius."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Historical 2022 competition; the author labels the 0.02855/0.03262/0.03363/0.03510 figures as single-model Private scores during the competition, not final rows."
    limitations: "No public code repository is published; the write-up emphasizes only the differentiating parts, so the full pipeline is less documented than the first two."
  - id: candidate-generation-01
    statement: >-
      Editorial synthesis: all three reviewed top teams structure their solution
      as candidate generation (recall) followed by GBDT ranking, and treat recall
      coverage as the dominant lever. The first place calls candidate generation
      "the key to beyond limitation of accuracy" and reports HitNum@100 growth;
      the third place calls the pipeline "very similar to others' (candidate
      generation + ranking)" and attributes its largest single gains to
      recall-strategy features and candidate expansion; the second place's recall
      stage is popularity-based after itemCF underperformed, and its teammate's
      diverse-recall strategies (postal-code counters, graph walks) feed the
      ranking stage. None of the three documents a deep-learning ranker in the
      final system.
    kind: editorial-inference
    evidence:
      - source_id: source-hm-1st-writeup
        locator: "Overview; Retrieval"
        support_summary: "The first place frames candidate generation as the key lever and reports the weekly HitNum@100 retrieval table."
      - source_id: source-hm-3rd-writeup
        locator: "opening; highlighted levers"
        support_summary: "The third place calls the pipeline candidate generation + ranking and attributes its largest gains to recall-strategy features and candidate expansion."
      - source_id: source-hm-2nd-writeup
        locator: "wht1996 solution; @paweljankiewicz solution"
        support_summary: "The second place's recall is popularity-based after itemCF underperformed, with diverse-recall strategies feeding the ranking stage."
    supports_claim_refs:
      - "competition-h-and-m-personalized-fashion-recommendations#approach-1st-01"
      - "competition-h-and-m-personalized-fashion-recommendations#approach-2nd-01"
      - "competition-h-and-m-personalized-fashion-recommendations#approach-3rd-01"
    reproduction_ids: []
    conditions: "Editorial synthesis of source-reported facts; the convergence framing is interpretation, while each cited fact is directly in the sources."
    limitations: "Three teams agreeing does not establish the pattern for all recommendation tasks; the second team's recbole attempt shows deep learning was tried and rejected, not never considered."
  - id: dl-01
    statement: >-
      The reviewed top teams document different outcomes for deep-learning and
      multimodal components. The second place tried several recbole deep
      learning models and found they "weren't so good". The first place found
      image and text features did not help its ranking model (noting they should
      be useful for the cold-start problem). The third place used text and image
      embeddings from public pre-trained models plus a BPR matrix-factorization
      user2item similarity as ranking features, with the BPR similarity its
      most-improving single feature (LB 0.03363 -> 0.03510).
    kind: source-reported
    evidence:
      - source_id: source-hm-2nd-writeup
        locator: "@paweljankiewicz solution — What didn't work"
        support_summary: "The write-up states that several recbole deep learning models were tried and weren't so good."
      - source_id: source-hm-1st-writeup
        locator: "Overview"
        support_summary: "The write-up states image and text features didn't help while being potentially useful for cold start."
      - source_id: source-hm-3rd-writeup
        locator: "highlighted levers; Features"
        support_summary: "The write-up describes the BPR user2item similarity as the most-improving feature and lists text/image embeddings from public pre-trained models among the features."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Each team's statement is bounded to its own pipeline; no controlled cross-team experiment was run."
    limitations: "The first and second places report negatives on multimodal/deep-learning components while the third uses embedding similarities as features; the disagreement is about magnitude and role, not a clean contradiction."
  - id: comparability-01
    statement: >-
      Editorial synthesis: the verified final private scores are tight (0.03792 /
      0.03741 / 0.03623 for ranks 1-3, then 0.03563 / 0.03553 / 0.03529), and
      each embeds a different candidate-generation and ensembling recipe: the
      first place submitted a 12-model GBDT ensemble over ~100 candidates, the
      second a two-pipeline team ensemble, and the third an average of 16 GBDT
      models. The 0.00051 gap between ranks 1 and 2 therefore cannot be read as
      a model-quality difference, and the public/private order even swaps for
      sirius (public 4 -> private 3) and Hongwei Zhang (public 3 -> private 4).
      Last-window training choices and recall coverage materially shaped the
      final standings.
    kind: editorial-inference
    evidence:
      - source_id: source-hm-official-leaderboard-api
        locator: "Final private leaderboard rows 1-6; publicLeaderboard"
        support_summary: "The verified top scores and the public/private order swap for sirius and Hongwei Zhang."
      - source_id: source-hm-1st-writeup
        locator: "Ranking — Model"
        support_summary: "The 5 LightGBM + 7 CatBoost ensemble over ~100 candidates."
      - source_id: source-hm-2nd-writeup
        locator: "wht1996 solution; How we cooperated"
        support_summary: "The two-pipeline team ensemble and the candidate/solution exchange."
      - source_id: source-hm-3rd-writeup
        locator: "Models"
        support_summary: "The final average of 16 GBDT models."
    supports_claim_refs:
      - "competition-h-and-m-personalized-fashion-recommendations#final-01"
      - "competition-h-and-m-personalized-fashion-recommendations#approach-1st-01"
      - "competition-h-and-m-personalized-fashion-recommendations#approach-2nd-01"
      - "competition-h-and-m-personalized-fashion-recommendations#approach-3rd-01"
    reproduction_ids: []
    conditions: "Editorial synthesis of source-reported facts; the ranks and scores themselves are verified leaderboard facts."
    limitations: "Attributing the rank gaps to ensembling and recall is inference; no source decomposes any team's score into components."
  - id: compute-01
    statement: >-
      Documented compute is partial and team-specific. The first place ran most
      models on a 128G-RAM/64-vcore/TITAN RTX desktop, used a 64G-RAM teammate
      desktop, and rented 300G-RAM GCP instances plus vast.ai GPU servers in the
      last week; it accelerated inference with TreeLite (2X) and CatBoost-GPU
      (30X vs LightGBM-CPU) and split users into 28 groups for parallel
      multi-server inference. The second place documents no hardware; its Rust
      feature-engineering framework was built for speed but no resource profile
      is given. The third place documents no hardware. None of the three
      publishes wall-clock or total GPU-hour totals, and none publishes a code
      repository.
    kind: source-reported
    evidence:
      - source_id: source-hm-1st-writeup
        locator: "Optimization; Machine; Overview"
        support_summary: "The write-up gives the desktop specs, the teammate RAM, the last-week rentals, the inference speedups and the 28-group parallel inference."
      - source_id: source-hm-2nd-writeup
        locator: "@paweljankiewicz solution"
        support_summary: "The write-up describes the Rust feature-engineering framework but gives no hardware or runtime figures."
      - source_id: source-hm-3rd-writeup
        locator: "opening; Models"
        support_summary: "The write-up gives no hardware or runtime figures."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Hardware statements are author-reported; rented-instance figures are instance sizes, not measured totals."
    limitations: "No wall-clock, GPU-hour or memory totals are documented for any team; the second and third places document no hardware at all."
  - id: gaps-01
    statement: >-
      Known gaps recorded at inspection: the Kaggle /writeups index route
      rendered no solution list (a "can't find that page" shell), so solution
      discovery used the curated farid index; the rendered leaderboard page
      omitted rows 2, 3, 5, 6 and others (a render gap; standings were taken from
      the complete API); the live overview render exposed only the
      evaluation/submission sections, with description/timeline/prizes read from
      a 2022-05-13 Wayback snapshot; the data page's License value and several
      file sizes did not render; none of the three reviewed write-ups publishes
      a code repository; the second-place write-up renders no posting date; the
      public/private test split percentage is not stated in any inspected
      source; and the farid index's rank labels beyond the cross-matched set are
      not independently tied to official standings rows here.
    kind: editorial-inference
    evidence:
      - source_id: source-hm-official-leaderboard
        locator: "Omitted rows"
        support_summary: "The rendered leaderboard page omitted ranks 2, 3, 5, 6 and others in the 2026-12-07 fetch."
      - source_id: source-hm-official-overview
        locator: "Partial render"
        support_summary: "The live overview render exposed only the evaluation and submission sections."
      - source_id: source-hm-official-data
        locator: "License; file sizes"
        support_summary: "The data page rendered the License heading without a value and omitted several file sizes."
    supports_claim_refs:
      - "competition-h-and-m-personalized-fashion-recommendations#final-01"
    reproduction_ids: []
    conditions: "Gaps recorded as of the 2026-12-07 inspection."
    limitations: ""
  - id: lesson-01
    statement: >-
      Bounded lesson: in this recommendation task, all three reviewed top teams
      converged on a two-stage candidate-generation + GBDT-ranking pipeline, and
      the separation came less from model sophistication than from recall
      coverage and candidate-set design — the first place made candidate
      generation "the key", the third place attributed its largest gains to
      recall-strategy features (0.02855 -> 0.03262) and a BPR similarity feature
      (0.03363 -> 0.03510), and the second place's recall relied on popularity
      and postal-code-grouped counters. Deep learning was documented as not
      working by the second place, and the first place found image/text features
      unhelpful for ranking. With verified top scores tight (0.03792 / 0.03741 /
      0.03623) and the public/private order swapping for two teams, adjacent-rank
      gaps are not model-quality statements. This lesson is bounded to these
      solutions and this competition.
    kind: editorial-inference
    evidence:
      - source_id: source-hm-1st-writeup
        locator: "Overview; Retrieval"
        support_summary: "The candidate-generation-as-key framing and the HitNum@100 retrieval growth."
      - source_id: source-hm-3rd-writeup
        locator: "highlighted levers"
        support_summary: "The recall-strategy-feature and BPR-similarity score jumps."
      - source_id: source-hm-2nd-writeup
        locator: "wht1996 solution; @paweljankiewicz solution"
        support_summary: "The popularity/postal-code recall and the recbole deep-learning failure."
      - source_id: source-hm-official-leaderboard-api
        locator: "Final private leaderboard rows 1-6"
        support_summary: "The tight verified top scores."
    supports_claim_refs:
      - "competition-h-and-m-personalized-fashion-recommendations#candidate-generation-01"
      - "competition-h-and-m-personalized-fashion-recommendations#dl-01"
      - "competition-h-and-m-personalized-fashion-recommendations#comparability-01"
    reproduction_ids: []
    conditions: "Editorial synthesis bounded to the three reviewed top teams and this competition; not a general claim about all recommendation tasks."
    limitations: ""
---

## At a glance

H&M Personalized Fashion Recommendations (Feb 7 – May 9, 2022, closed, Featured
Prediction Competition, $50,000 across 6 prizes) asked participants to predict,
for each customer, up to 12 article_ids the customer will purchase in the 7-day
window after the training data ends [claim:task-01]. Submissions were scored on
MAP@12 (maximize), with no penalty for using the full 12 predictions
[claim:metric-01]. The data set pairs a purchase-history transactions table with
customer and article metadata, garment images, and product-description text
[claim:data-01]; winners were decided solely by private-leaderboard ranking
[claim:rules-01].

This evidence map reviews three independently authored top-team sources: first
place senkin13 & 30CrMnSiA (retrieval strategies + interaction feature
engineering + GBDT; 5 LightGBM + 7 CatBoost ensemble; private 0.03792)
[claim:approach-1st-01], second place hello world (popularity recall +
two-stage LightGBM, diverse recall with postal-code counters and Rust feature
engineering; private 0.03741) [claim:approach-2nd-01], and third place sirius
(candidate generation + ranking with recall-strategy features and a BPR
user2item similarity; 16-model GBDT average; private 0.03623)
[claim:approach-3rd-01]. All three converge on a two-stage candidate-generation
+ GBDT-ranking pipeline and treat recall coverage as the dominant lever
[claim:candidate-generation-01]. Deep learning and multimodal features have a
mixed, team-specific record across the three [claim:dl-01]. The verified top
scores are tight (0.03792 / 0.03741 / 0.03623), so adjacent-rank gaps are not
model-quality statements [claim:comparability-01].

Coverage: reviewed (three independently authored primary solution sources; two
structured solution records — first and second place; third place is
evidence-map coverage via its write-up only). The curated farid index lists 24 solution links in total; the first, second,
and third places are covered here, and the remaining 21 curated links are
recorded as unreviewed discovery leads
[claim:gaps-01].

## Suggested first experiment

Editorial inference: with authorized access to the official data [claim:data-01],
build an identity-grouped temporal split that mimics the 7-day test window,
generate a popularity-based candidate set per customer, and train one LightGBM
ranker with a handful of user-item interaction features; measure MAP@12 on the
held-out week and check CV-LB correlation [claim:approach-1st-01]. Then run
exactly one recall-coverage change (expand candidates from dozens to a few
hundred and add recall-strategy features) [claim:approach-3rd-01]. Stop when the
single recall change's local MAP@12 gain flattens. This isolates the two levers
this guide flags; it does not claim the 0.037-level scores, which depend on the
ensembles and feature stacks described below [claim:comparability-01].

## Problem, data, and evaluation

The official framing: H&M Group invites product recommendations built from
previous transactions plus customer and product metadata, motivated by shopping
experience and sustainability (fewer returns, less transportation emissions)
[claim:task-01]. The prediction unit is the customer: for each customer_id in
the sample submission, predict up to 12 article_ids purchased in the 7-day
period after training; customers with no test-period purchase are excluded from
scoring [claim:task-01][claim:data-01]. Training data is transactions_train.csv
(duplicate rows are repeat purchases of the same item), with customers.csv,
articles.csv and a garment-image folder [claim:data-01].

The official metric is MAP@12 (maximize): per-customer average precision over up
to 12 predicted article_ids, averaged over customers, with the formula
MAP@12 = (1/U) · Σ_u (1/min(m,12)) · Σ_{k=1..min(n,12)} P(k)·rel(k)
[claim:metric-01]. Because there is no penalty for using the full 12 slots,
predicting 12 items per customer is advantageous [claim:metric-01]. The Kaggle
metric tag renders the generic "MAP@{K}" while the Evaluation prose names MAP@12
specifically; the prose is treated as the metric definition. The public/private
test split percentage is not stated in any inspected source [claim:gaps-01].

## Validation strategy

The reviewed teams all used a temporal holdout that mimics the test window, and
none documented a multi-fold CV structure. The first place used 6 weeks of
transactions as train and the last week as validation, retrieving 100 candidates
per user, and reported a stable CV-LB correlation [claim:approach-1st-01]. The
second place's paweljankiewicz stream trained on 2-3 months of transactions with
the last week to validate, and the two members kept different training windows
(adopting the shorter window worsened one member's score)
[claim:approach-2nd-01]. The third place trained BPR similarity per week on all
transactions before the target week and labels its quoted figures as single-model
Private scores [claim:approach-3rd-01]. These splits are not directly comparable
across teams (different train-window lengths), so CV values should not be pooled.

## Top-solution comparison

The future site generates this table from `solution_ids`. During drafting, the
underlying records are `solution-hm-1st` and `solution-hm-2nd`; the third place
is covered at guide level via [claim:approach-3rd-01].

| Rank (private) | Team | Approach | Reported scores (split) | Validation | Code |
| --- | --- | --- | --- | --- | --- |
| 1 | senkin13 & 30CrMnSiA | Retrieval strategies + interaction FE + GBDT; 5 LightGBM + 7 CatBoost ensemble | 0.03792 private (official); 0.0371 / 0.0367 "lb" (unlabeled, ≈ public 0.03716); 0.0441 cv | 6-week train / last-week valid | none published |
| 2 | hello world | Popularity recall + two-stage LightGBM; diverse recall (postal-code counters, graph walks), Rust FE, lambdarankmap | 0.03741 private (official); 0.0368 / 0.0362 / 0.0355 "Leaderboard" (unlabeled, ≈ public 0.03683) | 2-3 month train / last-week valid | none published |
| 3 | sirius | Candidate generation + ranking; recall-strategy features; BPR user2item similarity; 16-model GBDT average | 0.03623 private (official); 0.03510 / 0.03262 single-model Private (author-labeled) | per-week BPR; target-week holdout | none published |

The first and second places agree that popularity-style recall and interaction
features carry the signal, and both ensembled GBDT models; the third place
agrees on the candidate-generation + ranking shape and adds a matrix-factorization
similarity feature. The write-up "lb"/"Leaderboard" figures are unlabeled-split
live numbers that align closely with each team's official public-LB row, so they
must not be read as private scores. The public/private order even swaps for
sirius and Hongwei Zhang, reinforcing that small gaps are not rank-stable
[claim:comparability-01].

## Decisive techniques and evidence

**Candidate generation as the key lever.** The first place states candidate
generation is "the key to beyond limitation of accuracy" and tracks HitNum@100
growth week over week [claim:approach-1st-01]. The third place attributes its
largest single gain (0.02855 → 0.03262) to recall-strategy features plus
expanding candidates from dozens to hundreds, and warns that increasing recall
num alone gives "very very poor" CV [claim:approach-3rd-01]. This is an
editorial-inference convergence across the three teams
[claim:candidate-generation-01], not an isolated ablation in any one source.

**Similarity features.** The third place's most-improving feature is a BPR
matrix-factorization user2item similarity (AUC ~0.720, lifting LB 0.03363 →
0.03510), alongside word2vec item2item and text/image embeddings
[claim:approach-3rd-01]. The first place uses itemCF, word2vec and ProNE
similarities as part of its feature table [claim:approach-1st-01]. The second
place uses itemCF similarity features and MobileNet image similarities in recall
[claim:approach-2nd-01].

**Postal-code popularity (second place).** paweljankiewicz reports that
popularity counters over customer-attribute combinations "boosted my score
significantly" when postal_code is included, with some combinations reaching
10-11% precision [claim:approach-2nd-01]. This is competition-specific: the team
frames the task as partly predicting product availability per postal_code
[claim:approach-2nd-01], and a different participant reported postal-code
aggregation underperforming plain popularity in his case, so the gain is not
universally reproduced across the reviewed sources.

**Deep learning and multimodal features (mixed record).** The second place tried
several recbole deep learning models and found they "weren't so good"; the first
place found image/text features unhelpful for ranking (though potentially useful
for cold start); the third place uses text/image embeddings and BPR similarity as
features [claim:dl-01]. The disagreement is about magnitude and role, not a clean
contradiction.

## Unsuccessful approaches

Documented attempts that did not work, per the reviewed sources:

- First place: cold-start items in the candidate set "will never be ranked to
  top12 due to lacking of interaction information"; image/text features did not
  help the ranking model [claim:approach-1st-01][claim:dl-01].
- Second place: several recbole deep learning models "weren't so good";
  itemCF-based recall underperformed direct popularity selection; adopting the
  teammate's shorter training window worsened one member's score
  [claim:approach-2nd-01][claim:dl-01].
- Third place: increasing recall num without recall-strategy features gave "very
  very poor" CV [claim:approach-3rd-01].

This is not an exhaustive list of experiments; absence of a documented failure
here is not evidence a technique fails generally.

## Compute and reproducibility

Documented compute is partial and team-specific [claim:compute-01]. The first
place ran most models on a 128G-RAM/64-vcore/TITAN RTX desktop, used a 64G-RAM
teammate desktop, and rented 300G-RAM GCP instances plus vast.ai GPU servers in
the last week; it accelerated inference with TreeLite (2X) and CatBoost-GPU
(30X vs LightGBM-CPU) and split users into 28 groups for parallel multi-server
inference. The second and third places document no hardware. No team publishes
wall-clock or total GPU-hour totals, and none of the three publishes a code
repository, so reproducibility status is `not-assessed` for both structured
solution records. Distinguishing full-ensemble training, individual models,
inference, and total experimentation cost is not possible from the sources.

## Transferable lessons and limits

A participant could test, in a new recommendation competition: (1) treat
candidate generation as a first-class lever and measure candidate coverage
before tuning the ranker; (2) compare recall strategies (popularity,
attribute-grouped counters, cooccurrence, graph/embedding similarity) before
committing compute to ranking; (3) use a temporal holdout that mimics the test
window and check CV-LB correlation before trusting local scores; (4) separate
ensemble-scale and recall-coverage differences when leaderboard scores are tight.
Likely failure modes: the postal-code popularity insight depends on an analogous
store-availability structure and was not reproduced by every participant; deep
learning rankers were documented as not working here but may work elsewhere; the
BPR similarity gain is specific to this interaction structure. A disconfirming
experiment: run the same ranker with and without recall-strategy features on a
fixed temporal split — if the gain does not replicate, the recall-coverage lesson
does not transfer. Related canonical practices are linked for reading:
[feature families](/practices/feature-family-ablation/) and
[validation checks](/practices/validation-checks/).

## Sources, gaps, and corrections

Registered sources (IDs): official overview (live partial render) and archived
overview (2022-05-13 Wayback snapshot) for task/metric/timeline/prizes; official
data page; official rules page; competition metadata API; leaderboard API
(final standings); rendered leaderboard page (partial, render-gap record); the
three top-place write-ups; and the farid curated index (discovery lead). The
`/writeups` index render-gap record (`source-hm-writeups-index`) is retained as
an orphan source record, not linked from this guide's `source_ids`: it documents
that the route rendered no solution list, but because it carries no reviewed
content (`content_reviewed: false`) it is not evidence and is deliberately not
linked, so it does not block publication.

Render-state notes (dated): on 2026-12-07 the live overview render exposed only
the evaluation/submission sections; description/timeline/prizes were read from
the 2022-05-13 Wayback snapshot. The rendered leaderboard page omitted rows 2,
3, 5, 6 and others; standings were taken from the complete leaderboard API. The
/writeups index route returned no solution list, so discovery used the farid
curated index. The data page's License value and several file sizes did not
render. These are recorded as gaps in [claim:gaps-01], not resolved.

Contradictions and open questions: the public/private order swap for sirius and
Hongwei Zhang is retained as a leaderboard fact; the postal-code popularity gain
is retained with its non-reproduction note; the deep-learning/multimodal record
is retained as a team-specific disagreement [claim:dl-01]. The public/private
test split percentage remains unknown. Reviewer/date: recorded in the frontmatter (`reviewed_by`/`reviewed_at`)
following the independent exact-head review.