---
# Competition guide — see templates/competition.md and docs/content-model.md.
# Published after exact-head independent review per docs/editorial-workflow.md;
# reviewer identity and date recorded in the frontmatter below.
schema_version: 1
id: competition-ieee-fraud-detection
slug: ieee-fraud-detection
status: published
title: "IEEE-CIS Fraud Detection: unseen clients and reconstructed identifiers"
summary: >-
  An evidence map of the 1st- and 2nd-place solutions for fraud detection on
  anonymized e-commerce transactions: predicting unseen clients rather than
  unseen transactions, reconstructing identifiers from anonymized columns, and
  validating under temporal and entity shift.
reviewed_by: review-ieee subagent qwen4-35b-a3b (policy-named Claude Sonnet unavailable)
reviewed_at: '2026-12-05'
meta_kaggle_id: "14242"
kaggle_bible_completeness_level: 2
kaggle_bible_completeness_label: evidence-map
editorial_status: published
kaggle_slug: ieee-fraud-detection
competition_url: "https://www.kaggle.com/competitions/ieee-fraud-detection"
end_date: "2019-10-03"
coverage: reviewed
modalities:
  - tabular
tasks:
  - binary-classification
dataset_characteristics:
  - temporal
  - grouped-entities
  - high-cardinality
  - sparse
  - distribution-shift
metrics:
  - id: auc
    name: "Area Under Receiver Operating Characteristic Curve"
    direction: maximize
    aggregation: "single global ROC AUC over all test-set predictions; winners determined by private-leaderboard ranking"
    source_id: source-ieee-fraud-meta-inventory
learning_goals:
  - "Frame a fraud task as predicting unseen entities, not unseen rows, and check what that implies for validation."
  - "Reconstruct entity identifiers from anonymized columns and convert them into leakage-safe aggregate features."
  - "Design several forward-in-time validation splits and compare them against leaderboard movement."
  - "Combine gradient-boosting models with stacking and entity-level post-processing, and recognize its overfitting risk."
solution_ids:
  - solution-ieee-fraud-fraudsquad
  - solution-ieee-fraud-uncles-puppies
practice_ids: []
source_ids:
  - source-ieee-fraud-official-overview
  - source-ieee-fraud-official-data
  - source-ieee-fraud-official-rules
  - source-ieee-fraud-official-leaderboard
  - source-ieee-fraud-meta-inventory
  - source-ieee-fraud-fraudsquad-part1
  - source-ieee-fraud-fraudsquad-part2
  - source-ieee-fraud-uncles-cpmp-view
  - source-ieee-fraud-uncles-team-story
claims:
  - id: task-01
    statement: >-
      IEEE-CIS Fraud Detection asks participants to predict the probability
      that an online e-commerce transaction is fraudulent (binary target
      isFraud), benchmarking fraud-detection models on a large-scale dataset
      of Vesta Corporation's real-world e-commerce transactions; the hosts are
      the IEEE Computational Intelligence Society and Vesta Corporation.
    kind: source-reported
    evidence:
      - source_id: source-ieee-fraud-official-overview
        locator: "Overview task description and acknowledgements"
        support_summary: >-
          "In this competition, you'll benchmark machine learning models on a
          challenging large-scale dataset. The data comes from Vesta's
          real-world e-commerce transactions..." with IEEE-CIS described as
          the partner organization.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official competition framing, 2019 edition."
    limitations: "Does not certify current availability or any historical score."
  - id: data-01
    statement: >-
      The data is broken into two file families, identity and transaction,
      joined by TransactionID; not all transactions have corresponding
      identity information. The target is the binary isFraud.
    kind: source-reported
    evidence:
      - source_id: source-ieee-fraud-official-data
        locator: "Dataset Description section"
        support_summary: >-
          "The data is broken into two files identity and transaction, which
          are joined by TransactionID. Not all transactions have corresponding
          identity information."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official data description at access time."
    limitations: "Row counts are not shown on the page because data files are gated behind rules acceptance."
  - id: data-02
    statement: >-
      TransactionDT is a timedelta from a given reference datetime, not an
      actual timestamp.
    kind: source-reported
    evidence:
      - source_id: source-ieee-fraud-official-data
        locator: "Dataset Description section"
        support_summary: >-
          "The TransactionDT feature is a timedelta from a given reference
          datetime (not an actual timestamp)."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official data description."
    limitations: "The reference datetime value is not documented on the rendered page."
  - id: data-03
    statement: >-
      Official categorical feature lists: transaction columns ProductCD,
      card1–card6, addr1/addr2, P_emaildomain, R_emaildomain, M1–M9; identity
      columns DeviceType, DeviceInfo, id_12–id_38. The Data Explorer reports
      1.35 GB across 5 files and 871 columns.
    kind: source-reported
    evidence:
      - source_id: source-ieee-fraud-official-data
        locator: "Categorical Features sections and Data Explorer summary"
        support_summary: "The official data page lists the categorical column families and the 1.35 GB / 5 files / 871 columns summary."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official data page at access time."
    limitations: "Column counts are aggregate across files; per-file schemas are not shown while gated."
  - id: metric-01
    statement: >-
      The evaluation metric is AUC ("Area Under Receiver Operating
      Characteristic Curve"), maximized, and winners are determined solely by
      their ranking on the private leaderboard; the competition ran public and
      private leaderboard phases.
    kind: source-reported
    evidence:
      - source_id: source-ieee-fraud-meta-inventory
        locator: "Inventory row id=14242: metric_abbreviation, metric_name, metric_direction"
        support_summary: "Inventory records metric AUC, direction maximize, and final_leaderboard_verified."
      - source_id: source-ieee-fraud-official-rules
        locator: "Section 9, Determining Winners"
        support_summary: "Potential winners are determined solely by their ranking on the private leaderboard."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Historical competition configuration."
    limitations: "The overview page rendered no evaluation section; the metric wording comes from the inventory and rules pages."
  - id: label-01
    statement: >-
      Per the competition host, the labeling logic defines a reported
      chargeback on a card as fraud (isFraud=1) and marks transactions
      posterior to it whose user account, email address, or billing address is
      directly linked as fraud too; if none of these is reported and found
      beyond 120 days, transactions are defined as legitimate (isFraud=0).
    kind: source-reported
    evidence:
      - source_id: source-ieee-fraud-fraudsquad-part1
        locator: "'Magic Feature' section, quoting the host's data post (discussion 101203)"
        support_summary: >-
          The 1st-place team quotes the host verbatim: "The logic of our
          labeling is define reported chargeback on the card as fraud
          transaction (isFraud=1) and transactions posterior to it with either
          user account, email address or billing address directly linked to
          these attributes as fraud too. If none of above is reported and
          found beyond 120 days, then we define as legit transaction
          (isFraud=0)."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Host-stated labeling rule, quoted by the 1st-place team."
    limitations: >-
      The host's original post (discussion 101203) did not fully render during
      review, so the rule is cited second-hand through the team's quotation.
  - id: clients-01
    statement: >-
      Among 73,838 training clients (credit cards) with two or more
      transactions, 71,575 (96.9%) are always isFraud=0, 2,134 (2.9%) are
      always isFraud=1, and only 129 (0.2%) mix both labels; cards rarely
      revert to legitimate after fraud.
    kind: source-reported
    evidence:
      - source_id: source-ieee-fraud-fraudsquad-part1
        locator: "'Magic Feature' section"
        support_summary: >-
          "The training dataset has 73838 clients (credit cards) with 2 or
          more transaction. Of those, 71575 (96.9%) are always isFraud=0 and
          2134 (2.9%) are always isFraud=1. Only 129 (0.2%) have a mixture."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Team-computed analysis of the official training data."
    limitations: "Not host-verified; based on the team's client reconstruction."
  - id: lifecycle-01
    statement: >-
      The competition ran from 2019-07-15 with entry and final submission
      deadline 2019-10-03 23:59 UTC; total prizes were USD 20,000 across 3
      prizes; maximum team size was 5; participants could submit 5 entries per
      day and select up to 2 final submissions for judging.
    kind: source-reported
    evidence:
      - source_id: source-ieee-fraud-official-rules
        locator: "Team Limits, Submission Limits, Competition Timeline, and competition-specific terms"
        support_summary: "The rules page lists team size 5, 5 entries/day with up to 2 finals, the 2019 dates, and TOTAL PRIZES AVAILABLE: $20,000 (10,000/7,000/3,000)."
      - source_id: source-ieee-fraud-meta-inventory
        locator: "Inventory row id=14242: enabled_at, deadline_at, reward_quantity, num_prizes, max_team_size"
        support_summary: "Inventory records enabled 2019-07-15, deadline 2019-10-03T23:59:00Z, USD 20,000, 3 prizes, max team size 5."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Historical competition configuration."
    limitations: "Rules text is the 2019 version at access time."
  - id: leaderboard-01
    statement: >-
      On the verified final leaderboard, FraudSquad placed 1st with 0.945884
      (354 entries) and 2 uncles and 3 puppies placed 2nd with 0.944210 (363
      entries); the listed top teams are within roughly 0.005 AUC of each
      other.
    kind: source-reported
    evidence:
      - source_id: source-ieee-fraud-official-leaderboard
        locator: "Final leaderboard rows 1–9"
        support_summary: >-
          "1 FraudSquad 0.945884 (354 entries); 2 2 uncles and 3 puppies
          0.944210 (363 entries); 3 Young for you 0.943769; ... 9 AlKo
          0.942129."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official final (private) leaderboard of the closed competition."
    limitations: "A 10th-place row was not visible in the rendered page; only displayed rows are cited."
  - id: shape-01
    statement: >-
      Per the 1st-place team, the competition's adversarial-validation AUC of
      1 reflects clients in the dataset changing radically over time rather
      than the nature of fraud changing; 68.2% of private-test rows belong to
      clients unseen in training, so the challenge is predicting unseen
      clients, not unseen time.
    kind: source-reported
    evidence:
      - source_id: source-ieee-fraud-fraudsquad-part1
        locator: "'Time is not most important' section"
        support_summary: >-
          "The reason adversarial validation has AUC=1 is not because the
          nature of fraud changes radically over time but rather because the
          clients in the dataset change radically over time... the challenge
          in this competition is building a model that can predict unseen
          clients (not unseen time)."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Team analysis of the private dataset as described in their write-up."
    limitations: "The 68.2%/16.4%/15.4% split is team-computed with a 'we were unsure about' residual category."
  - id: lesson-01
    statement: >-
      When a tabular competition's private test set is dominated by entities
      unseen in training, converting reconstructed entity keys into group
      aggregates — and validating with forward-in-time and entity-disjoint
      splits — is the transferable move; direct entity keys overfit.
    kind: editorial-inference
    evidence:
      - source_id: source-ieee-fraud-fraudsquad-part1
        locator: "'Preventing Overfitting' section"
        support_summary: "The winning team explicitly forbids direct UID use and prescribes groupby aggregates followed by deleting the uid column."
    supports_claim_refs:
      - "solution-ieee-fraud-fraudsquad#group-aggregation-01"
      - "solution-ieee-fraud-uncles-puppies#uid-aggregation-01"
    reproduction_ids: []
    conditions: >-
      Applies when entity identifiers are reconstructable and the test period
      contains entities absent from training; both winning teams acted on this
      pattern.
    limitations: >-
      Does not establish a specific model family or hyperparameters, and the
      2nd-place team's own last direct-uid submission was their best — the
      pattern is a default, not a law.
learning_card:
  outcome: >-
    Explain why entity-disjoint validation and aggregate identifier features
    matter when the private test set is dominated by clients unseen in
    training.
  prerequisites:
    - "Read an anonymized transaction table with a binary target and a timedelta-style time column."
    - "Define a group key and compute groupby aggregates without leakage."
  actual_data_access:
    instructions: >-
      For actual-data work, obtain authorized train/test files from the
      official data page; sign-in and rule acceptance are required. Competition
      data is not bundled.
    url: "https://www.kaggle.com/competitions/ieee-fraud-detection/data"
---

# IEEE-CIS Fraud Detection: unseen clients and reconstructed identifiers

## At a glance

IEEE-CIS Fraud Detection (Kaggle id 14242, July–October 2019) asks for the probability that an online e-commerce transaction is fraudulent (`isFraud`), from anonymized tabular data provided by Vesta Corporation and the IEEE Computational Intelligence Society [claim:task-01]. The instructive part is not the model menu but the entity structure: the 1st-place team showed that the competition's adversarial-validation AUC of 1 reflects client turnover over time, not a change in the nature of fraud, so the real task is predicting unseen clients rather than unseen transactions [claim:shape-01]. Labels propagate across accounts — a reported chargeback marks later linked transactions as fraud [claim:label-01] — and the final top teams sit within roughly 0.005 AUC of each other [claim:leaderboard-01], so entity handling and ensembling discipline, not a single model, decided the winner. This is an advanced tabular case: temporal behavior, sparse identifiers, and distribution shift.

**Coverage:** reviewed. Two solution records are registered — FraudSquad (1st) and 2 uncles and 3 puppies (2nd) — each backed by its own write-ups, plus four official competition pages and the meta-Kaggle inventory row. Official pages and write-ups were inspected through a rendering proxy on 2026-12-04. Other documented top-team write-ups (5th Lions, 6th The Zoo, 8th S.A.R.M.A, 9th AlKo, and others linked from the final leaderboard) are not registered; only the two winning teams have structured records.

**Suggested first experiment — editorial inference:** on a small authorized sample, reconstruct a client key from `card1`, `addr1`, and `D1`, then compare a model with direct uid features against one with uid-group aggregate features under a forward-in-time holdout, stopping when aggregate features no longer improve holdout AUC. This mirrors the winning teams' central move [View evidence](#evidence-solution-ieee-fraud-fraudsquad-group-aggregation-01); it is a design sketch supported by [claim:lesson-01], not a reproduction.

## Problem, data, and evaluation

Each row is an anonymized transaction; the target is binary `isFraud` [claim:data-01]. The data arrives as two file families — `transaction` and `identity` — joined by `TransactionID`, and not every transaction has a corresponding identity record [claim:data-01]. `TransactionDT` is a timedelta from a given reference datetime, not an actual timestamp [claim:data-02]. The official data page lists the categorical transaction columns (`ProductCD`, `card1`–`card6`, `addr1`/`addr2`, `P_emaildomain`, `R_emaildomain`, `M1`–`M9`) and identity columns (`DeviceType`, `DeviceInfo`, `id_12`–`id_38`); the Data Explorer reports 1.35 GB across 5 files and 871 columns [claim:data-03].

The labeling rule matters for how clients behave: a reported chargeback marks that transaction as fraud, and posterior transactions linked by user account, email address, or billing address are marked fraud too, with a 120-day window after which transactions are labeled legitimate [claim:label-01]. The 1st-place team analyzed the consequence: among 73,838 training clients with two or more transactions, 96.9% are always legitimate, 2.9% are always fraud, and only 0.2% mix both [claim:clients-01] — fraud is a client property, not an isolated event.

The metric is ROC AUC, maximized over all test-set predictions [claim:metric-01]. The competition ran from 2019-07-15 to a 2019-10-03 23:59 UTC deadline, with USD 20,000 in prizes across three places, teams of at most five, and 5 submissions per day with up to 2 final submissions [claim:lifecycle-01]. On the verified final leaderboard, FraudSquad took 1st with 0.945884 and 2 uncles and 3 puppies 2nd with 0.944210 [claim:leaderboard-01].

## Approaches

**FraudSquad (1st).** The team framed the task as predicting fraudulent clients rather than transactions [View evidence](#evidence-solution-ieee-fraud-fraudsquad-uid-reconstruction-01). Clients were reconstructed from `card1`, `addr1`, and `D1` ("days since client began"), with `D1n = TransactionDay − D1` giving the card start day; UIDs were found both by a dedicated script and by model-based discovery, and the script's UIDs served only EDA, special validation tests, and post-processing [View evidence](#evidence-solution-ieee-fraud-fraudsquad-uid-reconstruction-01). Because 68.2% of private-test clients are unseen in training, UIDs never entered models directly: they became group aggregates (for example groupby-uid means over the C and M columns), and the uid column was then deleted [View evidence](#evidence-solution-ieee-fraud-fraudsquad-group-aggregation-01). V columns were grouped by similar NaN structure and reduced via PCA, maximum uncorrelated subsets, or group means; a feature-selection suite — including forward selection, RFE, permutation importance, adversarial validation, correlation analysis, time consistency, client consistency, and train/test distribution checks — removed 19 time-inconsistent features [View evidence](#evidence-solution-ieee-fraud-fraudsquad-v-columns-01) [View evidence](#evidence-solution-ieee-fraud-fraudsquad-feature-selection-01). The final model combined three independently engineered gradient-boosting models (CatBoost 0.9639/0.9408, LGBM 0.9617/0.9384, XGB 0.9602/0.9324 public/private; a neural network at 0.9432 was built but unused); the two final submissions — a stack of LGBM on CAT+XGB predictions and an equal-weight ensemble — were both post-processed by replacing each client's predictions with that client's average, adding 0.001 LB [View evidence](#evidence-solution-ieee-fraud-fraudsquad-final-model-01) [View evidence](#evidence-solution-ieee-fraud-fraudsquad-final-submission-01).

**2 uncles and 3 puppies (2nd).** A five-member team formed through staged mergers, each merge adding model diversity [View evidence](#evidence-solution-ieee-fraud-uncles-puppies-team-formation-01). Every feature was screened for train-vs-test distribution, raw and frequency-encoded; many `card1` values appear only in test, so the raw feature was discarded and its frequency encoding kept [View evidence](#evidence-solution-ieee-fraud-uncles-puppies-train-test-screening-01). Frequency encoding of all features plus LightGBM permutation-importance selection (keep a feature only if permuting it improves no fold model; iterate to a fixed point) reached 0.942 public LB [View evidence](#evidence-solution-ieee-fraud-uncles-puppies-fe-selection-01). Two reconstructed uids — `uid1 = (day − D1) + P_emaildomain` and `uid2 = card1 + addr1 + (day − D1) + P_emaildomain` — were converted into groupby aggregates (transaction counts, next-transaction time gaps, amount mean/std/median), reaching 0.952 public LB [View evidence](#evidence-solution-ieee-fraud-uncles-puppies-uid-reconstruction-01) [View evidence](#evidence-solution-ieee-fraud-uncles-puppies-uid-aggregation-01). Target encoding of the uids and of transaction chains (uids combined with successive-amount columns such as V307) moved the LightGBM model to 0.9606 [View evidence](#evidence-solution-ieee-fraud-uncles-puppies-target-encoding-01). The final pipeline was a RankBlend of solo GBMs (about 0.9662) plus post-processing (about 0.9672), whose thresholds were calibrated by leaderboard probing — a step the authors themselves flag as a strong overfitting risk [View evidence](#evidence-solution-ieee-fraud-uncles-puppies-blend-01) [View evidence](#evidence-solution-ieee-fraud-uncles-puppies-pp-overfit-01).

Both teams exploited the same dataset property — fraud propagates forward within a client — but differently: FraudSquad through client-average post-processing of the final blend, the 2nd-place team through post-processing plus a temporal-shift stacking attempt that raised CV but dropped the leaderboard by 0.01 [View evidence](#evidence-solution-ieee-fraud-uncles-puppies-temporal-shift-failure-01).

## Validation strategy

FraudSquad never trusted a single strategy: forward-in-time holdouts (train first 4 months, skip 1, predict last; also 2-2-2 and 1-4-1 variants; the leaderboard itself equals train 6 / skip 1 / predict 1), GroupKFold with month as group, and known/unknown/questionable-client analysis by script UIDs [View evidence](#evidence-solution-ieee-fraud-fraudsquad-validation-strategy-01). When GroupKFold and forward holdouts disagreed, they trusted the forward holdout because GroupKFold includes backwards-in-time folds [View evidence](#evidence-solution-ieee-fraud-fraudsquad-validation-strategy-01).

The 2nd-place team ran four month-based rolling folds (0|23456, 01|3456, 012|456, 0123|56), training four models per model type and averaging validation AUC for features, HPO, and selection, with submissions via tree-count extrapolation or an unshuffled 8-fold average; their final validation was a simple HoldOut with 500,000 training transactions plus old/new cardholder score analysis, and HoldOut scores correlated highly with public and private results [View evidence](#evidence-solution-ieee-fraud-uncles-puppies-cv-scheme-01).

The two schemes are not directly comparable: different fold definitions, different holdout sizes, and different entity analyses. Only the final leaderboard scores are comparable across teams. Both teams' local-CV values track the public LB closely enough that their stage scores are plausible, but none of the intermediate values was independently verified here.

## Top-solution comparison

| Rank | Team | Final private LB | Central moves |
| --- | --- | --- | --- |
| 1 | FraudSquad | 0.945884 | Client-level framing; UID reconstruction; group aggregates; three-GBM stack + ensemble with client-average post-processing [claim:leaderboard-01] |
| 2 | 2 uncles and 3 puppies | 0.944210 | Frequency-encoding screening; permutation selection; uid aggregates; target encoding of uids and chains; RankBlend + leaderboard-calibrated post-processing [claim:leaderboard-01] |

The 0.945884 and 0.944210 figures are the only leaderboard-verified scores in this record. The stage scores quoted in the Approaches section (0.942–0.9672) are author-reported public-LB values produced under different pipelines and splits; they are not comparable across teams, and the 2nd-place team's .9672 figure does not state its split explicitly [View evidence](#evidence-solution-ieee-fraud-uncles-puppies-blend-01). The 0.0017 AUC gap between the two winners is of the same scale as the leaderboard-calibrated post-processing steps both teams describe, which is exactly why entity-disjoint validation matters more than leaderboard chasing.

## Source coverage note

Two independent primary author groups are registered. FraudSquad: Konstantin Yakovlev (kyakovlev) and Chris Deotte (cdeotte), with two write-up posts; Part 2's authorship is page-self (author block and citation render on the page), and Part 1's authorship is cross-referenced with a documented basis (first-person thanks to Konstantin, announcement of Part 2, and Part 2's own reference to Part 1). 2 uncles and 3 puppies: CPMP's write-up and sggpls's team story; both pages render no author block, so attribution rests on documented cross-references recorded in each source record. Official sources: the overview, data, rules, and leaderboard tabs plus the meta-Kaggle inventory row (competition id 14242). The EliotAndres/kaggle-past-solutions index was used only to locate leads, not as a content source. Not registered: the host's original data post (discussion 101203), the other top-10 write-ups linked from the leaderboard, and the 2nd-place team's promised-but-unverified kernels/repository.

## Source limitations

- All Kaggle pages and write-ups were inspected on 2026-12-04 through the r.jina.ai rendering proxy; rendered pages omit some interactive elements (author blocks, some leaderboard rows, comment counts). Author attribution for Part 1, the CPMP view, and the team story is cross-referenced rather than page-self; each source record documents the basis.
- The host's original data post (discussion 101203), the source of the isFraud labeling rule, did not fully render; the rule is cited through the 1st-place team's verbatim quotation [claim:label-01].
- No solution was reproduced: the public kernels were not executed, and the 2nd-place team's promised public code was not located during review. All scores except the two final leaderboard scores are author-reported.
- Column semantics (`D1`, `card1`, `addr1`, the V-columns) are competitor-inferred; the host did not document them in the rendered pages.
- The final leaderboard's 10th-place row was not visible in the rendered page; cited scores are as displayed.

## Bounded lesson

When a tabular competition's private test set is dominated by entities unseen in training — 68.2% of private-test clients for FraudSquad [View evidence](#evidence-solution-ieee-fraud-fraudsquad-group-aggregation-01) — direct entity keys overfit; converting them into group aggregates and validating with forward-in-time plus entity-disjoint splits is the transferable move [claim:lesson-01]. The lesson is bounded: it presumes reconstructable entity identifiers and a temporal entity shift; it does not establish that any specific model family wins, and neither winning team's exact hyperparameters are reported. Leaderboard-calibrated post-processing can win competitions, but both teams flag its overfitting risk, and the 2nd-place team spent more than half its submissions calibrating it [View evidence](#evidence-solution-ieee-fraud-uncles-puppies-pp-overfit-01).

## Unresolved questions

- Which uid definitions are most robust when identifier columns are only partially stable? The 2nd-place team's last direct-uid submission was their best, which contradicts their aggregate-first instinct and is unexplained in the sources [View evidence](#evidence-solution-ieee-fraud-uncles-puppies-uid-aggregation-01).
- How much of the 0.0017 AUC top-two gap comes from leaderboard-calibrated post-processing versus model diversity? No ablation in either write-up isolates this.
- Do the time-consistency failures (5% of columns harmful in FraudSquad's test) generalize to other temporal tabular competitions, or are they specific to this dataset's client turnover?
- What did the unreproduced kernels (the UID-detection script, the FE kernels, the XGB model kernel) actually implement beyond the write-up descriptions?
- A validation practice cross-link (for example practice-validation-checks) is future work: this record's `practice_ids` is empty until a practice's evidence matches this competition's temporal and entity-shift setting.