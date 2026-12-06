---
schema_version: 1
id: practice-identity-column-audit
slug: identity-column-audit
status: published
title: "Audit identity columns before using them as model features"
summary: >-
  A conditional method for identifier-like and reconstructed entity columns:
  measure train-versus-evaluation entity overlap, convert keys into group
  aggregates instead of feeding them raw, and slice validation by entity
  familiarity, grounded in the IEEE-CIS winners' handling of client cards.
reviewed_by: review-practice-ieee subagent qwen4-35b-a3b (policy-named Claude Sonnet unavailable)
reviewed_at: '2026-12-06'
topic: feature-engineering
evidence_scope: single-case
modalities:
  - tabular
tasks:
  - binary-classification
dataset_characteristics:
  - grouped-entities
  - high-cardinality
  - distribution-shift
techniques:
  - groupby-aggregation
  - target-encoding
evidence_claim_refs:
  - "competition-ieee-fraud-detection#shape-01"
  - "competition-ieee-fraud-detection#clients-01"
  - "competition-ieee-fraud-detection#label-01"
  - "competition-ieee-fraud-detection#lesson-01"
  - "solution-ieee-fraud-fraudsquad#uid-reconstruction-01"
  - "solution-ieee-fraud-fraudsquad#group-aggregation-01"
  - "solution-ieee-fraud-fraudsquad#validation-strategy-01"
  - "solution-ieee-fraud-fraudsquad#final-submission-01"
  - "solution-ieee-fraud-uncles-puppies#train-test-screening-01"
  - "solution-ieee-fraud-uncles-puppies#uid-reconstruction-01"
  - "solution-ieee-fraud-uncles-puppies#uid-aggregation-01"
  - "solution-ieee-fraud-uncles-puppies#target-encoding-01"
  - "solution-ieee-fraud-uncles-puppies#pp-overfit-01"
  - "solution-ieee-fraud-uncles-puppies#temporal-shift-failure-01"
source_ids:
  - source-ieee-fraud-fraudsquad-part1
  - source-ieee-fraud-fraudsquad-part2
  - source-ieee-fraud-uncles-cpmp-view
  - source-ieee-fraud-uncles-team-story
  - source-ieee-fraud-official-data
claims:
  - id: recommendation-01
    statement: >-
      Before an identifier-like column or reconstructed entity key enters a
      model, measure its train-versus-evaluation entity overlap and its
      distribution shift; when the evaluation period is dominated by entities
      absent from training, convert the key into group aggregates computed
      from information available at prediction time and drop the raw key
      rather than feeding identifier values directly.
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - "competition-ieee-fraud-detection#shape-01"
      - "solution-ieee-fraud-fraudsquad#uid-reconstruction-01"
      - "solution-ieee-fraud-fraudsquad#group-aggregation-01"
      - "solution-ieee-fraud-uncles-puppies#train-test-screening-01"
      - "solution-ieee-fraud-uncles-puppies#uid-reconstruction-01"
      - "solution-ieee-fraud-uncles-puppies#uid-aggregation-01"
    reproduction_ids: []
    conditions: >-
      The dataset contains identifier-like columns or a reconstructable entity
      key, the evaluation period can be compared with the training period on
      entity membership, and aggregates can be computed from rows that would
      exist when the prediction is made.
    limitations: >-
      Both IEEE-CIS winning teams acted on this pattern, but the second-place
      author's own final direct-uid submission was his best, so the evidence
      supports auditing and testing both routes rather than banning raw keys
      universally. The unseen-client share is team-computed, and the
      identifier columns' semantics were inferred by competitors rather than
      documented by the host.
  - id: recommendation-02
    statement: >-
      Keep the entity key for validation diagnostics: report validation
      separately for entities seen in training and entities absent from it,
      and treat entity-level post-processing, such as replacing predictions
      with an entity's average, as a separately validated hypothesis rather
      than a guaranteed gain.
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - "competition-ieee-fraud-detection#clients-01"
      - "competition-ieee-fraud-detection#label-01"
      - "competition-ieee-fraud-detection#lesson-01"
      - "solution-ieee-fraud-fraudsquad#validation-strategy-01"
      - "solution-ieee-fraud-fraudsquad#final-submission-01"
      - "solution-ieee-fraud-uncles-puppies#pp-overfit-01"
    reproduction_ids: []
    conditions: >-
      A reconstructed entity key has enough coverage to slice validation rows,
      and entity-level post-processing can be evaluated on a local split
      before any leaderboard probing.
    limitations: >-
      The first-place team reports its client-average post-processing added
      0.001 to the final leaderboard, while the second-place team calibrated
      post-processing thresholds by leaderboard probing, spent more than half
      its submissions on that step, and flagged strong overfitting risk. No
      cited source isolates the post-processing gain on a local split, and a
      reconstructed key that merges several cards breaks the assumption that
      fraud propagates within the key.
---

# Audit identity columns before using them as model features

## Decision

Decide how an identifier-like column — a native category key or a reconstructed entity key — should enter a model before it does. The recommendation: measure how much of the evaluation entity space is missing from training, screen identifier distributions across the split, convert the key into group aggregates rather than feeding raw identifier values to the model, and use the key to slice validation by entity familiarity. [claim:recommendation-01] [claim:recommendation-02]

## Use when

- Rows share entities — cards, accounts, customers, devices — and an identifier column exists or can be reconstructed from anonymized columns.
- The evaluation period contains entities that never appeared in training, so identifier values will not transfer even when the key itself is meaningful.
- Identifier columns are high-cardinality, and raw values could dominate model importance while carrying no usable information at prediction time.

## Avoid or adapt when

- When entity spaces overlap almost completely, a raw key may carry legitimate signal; the audit still applies, but aggregate conversion becomes one hypothesis to test instead of the default.
- When no reconstructable key exists, the method reduces to distribution screening plus familiarity analysis on the native categories.
- Target-encoded identifiers need fold-local fitting; the companion record `practice-leakage-boundaries` covers that boundary, and `practice-validation-checks` covers choosing the split itself.
- This record does not replace controlled feature-family testing; `practice-feature-families` covers adding one family at a time on frozen folds.

## Procedure

1. Define the prediction unit and list candidate identity columns. Record which columns the entity key is built from and whether the host documented their meaning; in IEEE-CIS the winning teams inferred the semantics of `card1`, `addr1` and `D1` themselves [client identification](/competitions/ieee-fraud-detection/#evidence-solution-ieee-fraud-fraudsquad-uid-reconstruction-01) [uid formulas](/competitions/ieee-fraud-detection/#evidence-solution-ieee-fraud-uncles-puppies-uid-reconstruction-01).
2. Measure entity overlap: count evaluation entities absent from training and report the share. The first-place team computed that 68.2 percent of private-test clients were missing from the training data, which reframed the task as predicting unseen clients rather than unseen transactions [entity turnover](/competitions/ieee-fraud-detection/#evidence-solution-ieee-fraud-fraudsquad-group-aggregation-01).
3. Screen identifier distributions train-versus-evaluation, both raw and encoded. The second-place team found many `card1` values present only in test, discarded the raw column, and kept its frequency encoding [distribution screening](/competitions/ieee-fraud-detection/#evidence-solution-ieee-fraud-uncles-puppies-train-test-screening-01).
4. Convert the key into group aggregates computed from rows available at prediction time — transaction counts, time gaps between an entity's transactions, amount means, standard deviations and medians — then delete the raw key column; both winning teams followed this route [aggregate conversion](/competitions/ieee-fraud-detection/#evidence-solution-ieee-fraud-fraudsquad-group-aggregation-01) [aggregate features](/competitions/ieee-fraud-detection/#evidence-solution-ieee-fraud-uncles-puppies-uid-aggregation-01).
5. Consider target encoding of the key or of key-chain features only with fold-local fitting, per `practice-leakage-boundaries`; the second-place team's target-encoding step moved its model to 0.9606 public LB, though the two write-ups attribute that value to different models [target encoding](/competitions/ieee-fraud-detection/#evidence-solution-ieee-fraud-uncles-puppies-target-encoding-01).
6. Slice validation by entity familiarity — entities seen in training, absent from training, and questionable — and report scores per slice. The first-place team's known/unknown/questionable analysis showed different models leading on different slices [familiarity slices](/competitions/ieee-fraud-detection/#evidence-solution-ieee-fraud-fraudsquad-validation-strategy-01).
7. Treat entity-level post-processing, such as replacing an entity's predictions with their average, as a separate hypothesis: validate it locally before any leaderboard probing. The first-place team's client-average step added 0.001 to its final leaderboard score, while the second-place team's probing-based calibration drew their own overfitting warning [client-average post-processing](/competitions/ieee-fraud-detection/#evidence-solution-ieee-fraud-fraudsquad-final-submission-01) [post-processing risk](/competitions/ieee-fraud-detection/#evidence-solution-ieee-fraud-uncles-puppies-pp-overfit-01).
8. Record the tension and test the raw-key route too: the second-place author avoided direct uid features out of overfitting fear and later called that a mistake, because his final direct-uid submission was his best [the hindsight note](/competitions/ieee-fraud-detection/#evidence-solution-ieee-fraud-uncles-puppies-uid-aggregation-01).

## Diagnostics and success criteria

- After each aggregation join, check row counts: aggregates must not duplicate or drop scored rows.
- Familiarity slices must use a key computable at validation time; a key reconstructed with evaluation-period information invalidates the slice.
- An identifier-derived feature with implausibly high importance needs an availability check before further tuning.
- Stop and redesign when raw identifier values appear mostly in the evaluation set, or when per-slice scores diverge so widely that one summary hides instability. No cited source supplies a universal divergence threshold.

## Competition evidence and disagreements

All cited claims are source-reported team analyses or official records registered in the [IEEE-CIS Fraud Detection evidence map](/competitions/ieee-fraud-detection/); none was reproduced here, and every stage score below is an author-reported public-leaderboard value.

The host's labeling rule marks transactions posterior to a reported chargeback as fraud when account, email or billing address links them, and the first-place team's client analysis found label behavior is stable per client: of 73,838 training clients with two or more transactions, 96.9 percent were always legitimate, 2.9 percent always fraudulent, and only 0.2 percent mixed both [labeling rule](/competitions/ieee-fraud-detection/#evidence-label-01) [client consistency](/competitions/ieee-fraud-detection/#evidence-clients-01). That stability is why entity-level summaries and post-processing carry signal at all.

The first-place team reconstructed clients from `card1`, `addr1` and `D1`, used script-derived uids only for EDA, special validation tests and post-processing, and — because 68.2 percent of private-test clients were absent from training — never fed uids to models directly, converting them into groupby aggregates over the C and M columns before deleting the key column [uid reconstruction](/competitions/ieee-fraud-detection/#evidence-solution-ieee-fraud-fraudsquad-uid-reconstruction-01) [aggregate features](/competitions/ieee-fraud-detection/#evidence-solution-ieee-fraud-fraudsquad-group-aggregation-01). Their validation combined forward-in-time holdouts with the known/unknown/questionable-client slice, where XGBoost led on known uids, LightGBM on unknown uids and CatBoost on questionable ones; the stack excelled in all three categories [validation strategy](/competitions/ieee-fraud-detection/#evidence-solution-ieee-fraud-fraudsquad-validation-strategy-01). Their final submissions replaced each client's predictions with that client's average, which they report as adding 0.001 to the leaderboard [final submission](/competitions/ieee-fraud-detection/#evidence-solution-ieee-fraud-fraudsquad-final-submission-01).

The second-place team screened every feature for train-versus-test distribution shift, found many `card1` values only in test, and discarded the raw column while keeping its frequency encoding [distribution screening](/competitions/ieee-fraud-detection/#evidence-solution-ieee-fraud-uncles-puppies-train-test-screening-01). They built two uids from card-start offsets, the card and address columns and the purchase email domain, converted them into aggregates reaching 0.952 public LB, then target-encoded uids and transaction chains to 0.9606 [uid formulas](/competitions/ieee-fraud-detection/#evidence-solution-ieee-fraud-uncles-puppies-uid-reconstruction-01) [aggregate features](/competitions/ieee-fraud-detection/#evidence-solution-ieee-fraud-uncles-puppies-uid-aggregation-01) [target encoding](/competitions/ieee-fraud-detection/#evidence-solution-ieee-fraud-uncles-puppies-target-encoding-01). The same author avoided direct uid features and later called that a mistake in hindsight: his final direct-uid CatBoost submission was his best [the hindsight note](/competitions/ieee-fraud-detection/#evidence-solution-ieee-fraud-uncles-puppies-uid-aggregation-01). Post-processing thresholds were tuned by leaderboard probing — more than half of the team's submissions — which the authors themselves flag as strong overfitting risk [post-processing risk](/competitions/ieee-fraud-detection/#evidence-solution-ieee-fraud-uncles-puppies-pp-overfit-01).

Disagreements and gaps kept visible:

- The 0.9606 stage value is attributed to the second-place team's LightGBM model in one write-up and to a solo CatBoost model in the other; the guide preserves both readings [target encoding](/competitions/ieee-fraud-detection/#evidence-solution-ieee-fraud-uncles-puppies-target-encoding-01).
- The aggregate-first default is contradicted by the second author's best direct-uid submission; neither write-up explains why.
- No cited source isolates the gain of identifier aggregates or entity post-processing on a local split; only the final private scores (0.945884 first, 0.944210 second) are leaderboard-verified, and the guide's own transfer lesson bounds the pattern [bounded lesson](/competitions/ieee-fraud-detection/#evidence-lesson-01).
- A temporal-shift retraining attempt that exploited fraud propagation raised CV but dropped the leaderboard by 0.01, so entity-level propagation features are not automatically safe [temporal-shift failure](/competitions/ieee-fraud-detection/#evidence-solution-ieee-fraud-uncles-puppies-temporal-shift-failure-01).

## Cost and alternatives

The cited sources report no runtime, memory or aggregation cost for identifier handling, so no measured budget can be quoted here. Distribution screening and overlap counting are cheap table operations relative to model training — an editorial expectation, not a measurement. A smaller alternative tests one aggregate family over one reconstructed key against a raw-key variant on frozen folds; a negative result from that subset does not rule out the full family, per `practice-feature-families`. The leaderboard-probing alternative consumed more than half of one team's submission budget, which the authors themselves warn against [post-processing risk](/competitions/ieee-fraud-detection/#evidence-solution-ieee-fraud-uncles-puppies-pp-overfit-01).

## Next experiment

Bounded hypothesis: on data you are authorized to use that contains entity turnover, one gradient-boosting baseline will score differently under raw identifier keys than under key-derived aggregates when validated forward-in-time with entity-familiarity slices. Procedure: reconstruct one entity key from the columns the host or a write-up identifies; measure the share of evaluation entities absent from training; freeze one split, metric and budget; train the baseline with and without the key's aggregates; report per-slice scores for seen, unseen and questionable entities. Decision criterion: set the keep/drop rule before running; adopt aggregates only if they improve the frozen comparison across slices, and record the raw-key result beside it rather than discarding it. This mirrors the winning teams' central move but is a proposed test, not a reproduction [bounded lesson](/competitions/ieee-fraud-detection/#evidence-lesson-01). See the [IEEE-CIS evidence map](/competitions/ieee-fraud-detection/) and the companion records `practice-validation-checks`, `practice-leakage-boundaries` and `practice-feature-families`.

## Sources and review notes

Evidence comes from the two winning teams' write-ups and the official competition pages registered in the [IEEE-CIS evidence map](/competitions/ieee-fraud-detection/); all sources were inspected through a rendering proxy during that record's review. No solution was reproduced, no identifier-aggregate gain is isolated in any cited source, and evidence scope is single-case: every claim comes from one competition, so this is not cross-competition consensus. The reviewer receipt (`reviewed_by`/`reviewed_at`) is applied at the independent exact-head review, per docs/editorial-workflow.md.