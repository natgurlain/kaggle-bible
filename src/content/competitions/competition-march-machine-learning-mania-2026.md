---
schema_version: 1
id: competition-march-machine-learning-mania-2026
meta_kaggle_id: '130469'
slug: march-machine-learning-mania-2026
status: published
title: "March Machine Learning Mania 2026: three bracket-forecasting philosophies under a Brier/MSE metric — a calibrated custom-rating XGBoost plus a negative-EV edge-sharpening gamble, a clipped 60/40 XGB+logistic blend, and logistic regression fused with prediction markets"
summary: "An evidence map of the twelfth annual March Machine Learning Mania competition: the 1st-place team fed a hand-tuned custom rating into a shallow XGBoost regressor, isotonic-calibrated it across all games and then sharpened prediction edges as an explicitly negative-expected-value gamble; the 2nd-place team blended XGBoost and logistic regression 60/40 with [0.02, 0.98] probability clipping on a combined men's + women's training set; and the 3rd-place team ran separate logistic-regression pipelines fused with ESPN BPI, Vegas and Kalshi market probabilities — all under a Brier/MSE metric scored on 126 tournament games, with the reviewed accounts documenting direct disagreements on calibration and XGB+LR blending."
reviewed_by: review-mmm-238 subagent qwen4-35b-a3b
reviewed_at: '2026-12-08'
learning_card:
  outcome: "Explain how the three reviewed March Machine Learning Mania 2026 podium accounts handled probability calibration, small-data model choice and post-processing risk under a Brier/MSE metric — and why their documented disagreements (isotonic calibration helping the 1st place but failing the 3rd; XGB+LR blending working for the 2nd but worsening the 3rd) stay unresolved on a 126-game scoring population."
  prerequisites:
    - "Understand pairwise probability prediction, Brier-score mechanics, cross-validation grouped by season (leave-one-season-out), logistic regression versus gradient boosting, and converting moneyline or championship-futures odds into Bradley-Terry win probabilities."
  actual_data_access:
    instructions: "For actual-data work, obtain authorized access to the M/W team, season, seeds, regular-season, tournament, box-score, Massey-ordinal and sample-submission files from the official data page after signing in and accepting the competition rules; the competition API records the data license as CC BY 4.0 and the files are not bundled here. No executed project is published."
    url: https://www.kaggle.com/competitions/march-machine-learning-mania-2026/data
learning_goals:
  - "Compare how three reviewed teams handled probability calibration, prediction clipping and post-processing risk under a Brier/MSE metric."
  - "Design leave-one-season-out validation for tournament forecasting when the scored population is ~126 games of a single tournament."
  - "Evaluate when prediction markets (ESPN BPI, Vegas moneylines, Kalshi futures) add orthogonal signal to a statistical bracket model, and under which competition rules."
  - "Read CV-to-leaderboard gaps on small-sample, single-tournament scoring populations without over-reading one season's results."
kaggle_bible_completeness_level: 2
kaggle_bible_completeness_label: evidence-map
editorial_status: published
kaggle_slug: march-machine-learning-mania-2026
competition_url: https://www.kaggle.com/competitions/march-machine-learning-mania-2026
end_date: '2026-04-07'
coverage: reviewed
modalities:
  - tabular
tasks:
  - binary-classification
dataset_characteristics:
  - temporal
  - grouped-entities
  - small-labeled-set
metrics:
  - id: mse
    name: "Mean Squared Error (Brier score)"
    direction: minimize
    aggregation: "Official evaluation algorithm is Mean Squared Error (competition API, evaluation algorithm id 291, public, LEGACY state). The overview's Evaluation section describes submissions evaluated on the Brier score between the predicted probabilities and the actual game outcomes, 'equivalent to mean squared error in this context'. The machine-imported inventory row records MSE / Mean Squared Error, minimize. The three reviewed top-team write-ups label the score MSE/Brier; the 3rd-place write-up and the 1st-place repository README state the final scoring covers 126 games, and the 2nd-place write-up frames it as ~63 scored games per gender — consistent with 63 games per 64-team tournament across both genders."
    source_id: source-mmm-2026-official-overview
solution_ids:
  - solution-mmm-2026-1st
  - solution-mmm-2026-2nd
  - solution-mmm-2026-3rd
practice_ids: []
source_ids:
  - source-mmm-2026-official-api
  - source-mmm-2026-official-leaderboard-api
  - source-mmm-2026-official-overview
  - source-mmm-2026-official-data
  - source-mmm-2026-official-rules
  - source-mmm-2026-official-leaderboard
  - source-mmm-2026-meta-inventory
  - source-mmm-2026-discovery-index
  - source-mmm-2026-1st-writeup
  - source-mmm-2026-1st-code
  - source-mmm-2026-2nd-writeup
  - source-mmm-2026-2nd-code
  - source-mmm-2026-3rd-writeup
  - source-mmm-2026-3rd-code
  - source-mmm-2026-sharpening-discussion
claims:
  - id: task-01
    statement: "March Machine Learning Mania 2026 — the twelfth annual edition — asked participants to forecast the outcomes of both the men's and women's 2026 NCAA Division I basketball tournaments by submitting win probabilities for every possible team matchup, not only the selected tournament field; men's and women's were combined into a single competition, and each submission row's ID concatenates the season with the two TeamIDs, predicting the probability that the lower TeamId beats the higher TeamId."
    kind: source-reported
    evidence:
      - source_id: source-mmm-2026-official-overview
        locator: "Overview; Description; Submission File"
        support_summary: "The overview frames the task as forecasting both tournaments by submitting predictions for every possible matchup, documents the combined single-competition format continued from 2025, and defines the ID format and the lower-TeamId prediction convention."
      - source_id: source-mmm-2026-official-api
        locator: "briefDescription; categories"
        support_summary: "The API records the brief 'Forecast the 2026 NCAA Basketball Tournaments' and the basketball/sports/mse categories."
      - source_id: source-mmm-2026-official-data
        locator: "Data Section 1 — MNCAATourneySeeds; SampleSubmissionStage1/Stage2"
        support_summary: "The data page defines the seed files, the Selection Sunday date (March 15, 2026, DayNum 132) and the two sample-submission stages covering 2022-2025 and current-season matchups."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Historical competition task as framed by the host; ground truth unfolded on television during March 19 - April 6, 2026 while Kaggle rescored submissions."
    limitations: "The total scored row count (132,133) is documented by the competition API and the 2nd-place write-up; the per-tournament scored-game counts (63 + 63 = 126) are author-reported, not official evaluation text."
  - id: metric-01
    statement: "The official metric is Mean Squared Error (competition API evaluation algorithm id 291, isPublic); the overview's Evaluation section describes it as 'the Brier score between the predicted probabilities and the actual game outcomes (this is equivalent to mean squared error in this context)'; the machine-imported inventory row records MSE / Mean Squared Error, minimize; and the reviewed write-ups label the score MSE/Brier with the final scoring covering 126 games."
    kind: source-reported
    evidence:
      - source_id: source-mmm-2026-official-overview
        locator: "Evaluation section"
        support_summary: "The rendered Evaluation section gives the Brier-score wording and the stated equivalence to mean squared error."
      - source_id: source-mmm-2026-official-api
        locator: "evaluationAlgorithm"
        support_summary: "The API returns evaluationAlgorithm {id 291, name 'Mean Squared Error', isPublic true, state LEGACY}."
      - source_id: source-mmm-2026-meta-inventory
        locator: "data/competition-inventory.csv row id=130469"
        support_summary: "The inventory row records metric abbreviation MSE, name 'Mean Squared Error', direction minimize."
      - source_id: source-mmm-2026-3rd-writeup
        locator: "Header line"
        support_summary: "The 3rd-place write-up header states '0.1160374 (MSE/Brier, 126 games)'."
      - source_id: source-mmm-2026-1st-code
        locator: "README header"
        support_summary: "The 1st-place README states '0.1097454 (MSE/Brier, 126 games)'."
      - source_id: source-mmm-2026-2nd-writeup
        locator: "Validation Strategy — CV–competition gap note"
        support_summary: "The 2nd-place author frames the scored population as ~63 games per gender, consistent with 126 total."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Minimize; lower is better; the final leaderboard is host-verified and locked per the API."
    limitations: "The Brier/MSE equivalence is the host's own wording; the mean-over-126-games aggregation is implied by the authors' framing and SQLRockstar's thread derivation (N = 126), not stated in official evaluation text beyond the overview sentence."
  - id: data-01
    statement: "The competition data spans five documented sections: Section 1 basics (team IDs men 1000-1999 and women 3000-3999, stable across seasons; tournament seeds since 1984-85; regular-season, conference and NCAA tournament game results since 1984-85, with compact-results files starting the 1985 season for men — the first 64-team tournament — and 1998 for women; season/DayNum alignment placing Selection Sunday at DayNum 132 and the men's championship at DayNum 154; sample submissions with Stage 1 covering 2022-2025 matchups and Stage2 the current season); Section 2 team box scores since 2003 (men) / 2010 (women); Section 3 geography; Section 4 public rankings — MMasseyOrdinals weekly rankings for men's teams only since 2003 across dozens of systems, with a host disclaimer that ranking release timing is outside the host's control; and Section 5 supplements (coaches with DayNum ranges for mid-season changes, conference affiliations, alternative spellings, bracket structure, NIT and other postseason results)."
    kind: source-reported
    evidence:
      - source_id: source-mmm-2026-official-data
        locator: "Data Sections 1-5"
        support_summary: "The data page documents each section's files and columns as summarized, including the men-only Section 4 wording and the release-timing disclaimer."
      - source_id: source-mmm-2026-2nd-writeup
        locator: "Data Preprocessing and Feature Engineering — Massey ordinals"
        support_summary: "The 2nd-place author relies on MMasseyOrdinals for men's teams only and defaults women's teams to 200, matching the official men-only wording."
      - source_id: source-mmm-2026-3rd-writeup
        locator: "Approach Details — Data Sources table"
        support_summary: "The 3rd-place author's data-source table lists competition-data coverage (1985-2026) and the external sources layered on top."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official data-page description; no data files were downloaded for this record."
    limitations: "File-level row counts and full column inventories beyond the page text were not audited; the 3rd-place author's pre-2015 Barttorvik NaN finding concerns an external source, not competition data."
  - id: format-01
    statement: "Submissions predict every possible matchup in one combined file: each row ID has the form SSSS_XXXX_YYYY (season, lower TeamId, higher TeamId) with Pred the probability the lower-ID team wins; men's and women's TeamIds do not overlap; participants may submit as many times as they wish before the tournaments start but must select the one submission that counts toward scoring; correctly formatted 2026 submissions score 0.0 until the games are played, and the pre-tournament leaderboard reflects 2021-2025 scores only until Kaggle fills in the 2026 outcomes and rescores."
    kind: source-reported
    evidence:
      - source_id: source-mmm-2026-official-overview
        locator: "Submission File; Description"
        support_summary: "The overview states the combined-format change, the every-possible-matchup requirement, the selection-of-one-submission instruction, the 0.0 pre-tournament scoring and the 2021-2025-only pre-tournament leaderboard with rescore dynamics."
      - source_id: source-mmm-2026-official-api
        locator: "totalSolutionRows"
        support_summary: "The API records totalSolutionRows 132133 for the 2026 submission population."
      - source_id: source-mmm-2026-2nd-writeup
        locator: "Steps to Reproduce"
        support_summary: "The 2nd-place author states the generated submission contains 132,133 rows of win-probability predictions for all possible 2026 matchups."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Historical format rules; the API records 5 submissions per day with 1 scored submission."
    limitations: "How the periodic rescores interacted with the final public/private score identity is not documented in the inspected sources (see split-01)."
  - id: split-01
    statement: "The competition API records leaderboardPercentage 1 and the rendered leaderboard page states 'The private leaderboard is calculated with approximately 99% of the test data'; the final leaderboard API's public and private rows carry identical displayScores on all 3,462 teams (compared per teamId on 2026-12-08 — 0 differing rows); the inspected sources do not document why the two leaderboards agree, so the interaction between the 1% public share and the identical final scores is recorded as a gap."
    kind: source-reported
    evidence:
      - source_id: source-mmm-2026-official-api
        locator: "leaderboardPercentage"
        support_summary: "The API records leaderboardPercentage 1."
      - source_id: source-mmm-2026-official-leaderboard
        locator: "Rendered leaderboard page statement"
        support_summary: "The rendered page states the private leaderboard is calculated with approximately 99% of the test data and that the competition has completed with final standings."
      - source_id: source-mmm-2026-official-leaderboard-api
        locator: "privateLeaderboard vs publicLeaderboard (all rows)"
        support_summary: "A per-teamId comparison of all 3,462 rows on 2026-12-08 found displayScore identical on every row."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Final standings of a closed competition; one API fetch on 2026-12-08."
    limitations: "The identical-score observation is as returned by a single API fetch; no same-day re-fetch was performed, and the overview's rescore narrative does not explain the identity."
  - id: timeline-01
    statement: "The competition ran from February 19, 2026 (API dateEnabled 2026-02-19T21:05:09Z) to an April 7, 2026 deadline (API 2026-04-07T16:00:00Z); the overview timeline sets the final submission deadline at March 19, 2026 4PM UTC — with updated data released at least once in advance — and the tournament results playing out March 19 - April 6 with leaderboard refreshes; Selection Sunday was March 15, 2026 (DayNum 132) per the data page; and the rank-1 team's single submission was last made 2026-03-18, before the final deadline."
    kind: source-reported
    evidence:
      - source_id: source-mmm-2026-official-api
        locator: "dateEnabled; deadline"
        support_summary: "The API records the enabled date and the April 7 competition deadline."
      - source_id: source-mmm-2026-official-overview
        locator: "Timeline section"
        support_summary: "The rendered timeline states the February 19 start, the March 19 4PM UTC final submission deadline with advance data updates, and the March 19 - April 6 results window."
      - source_id: source-mmm-2026-official-data
        locator: "Data Section 1 — MNCAATourneySeeds"
        support_summary: "The data page dates Selection Sunday as March 15, 2026 (DayNum 132)."
      - source_id: source-mmm-2026-official-leaderboard-api
        locator: "teams[teamId 15298855]"
        support_summary: "The rank-1 team record shows submissionCount 1 and lastSubmissionDate 2026-03-18T23:50:11Z."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Host-stated timeline; the organizers reserve the right to update dates."
    limitations: "The API's April 7 deadline is the competition deadline while the overview's March 19 4PM UTC date is the scoring final-submission deadline — both are recorded as distinct, not reconciled into one date."
  - id: rules-01
    statement: "The rendered rules document the competition's specific terms: total prizes $50,000; maximum team size five with merger conditions; a maximum of five submissions per day with one final submission selected for judging; external data allowed if publicly available and equally accessible at no cost, or meeting the 'reasonably accessible to all' / 'minimal cost' reasonableness criteria, with automated machine-learning tools allowed under an appropriate license; winners obligated to publish a detailed methodology description with a code repository link sufficient to reproduce the approach; public code sharing on the competition forum or notebooks deemed an OSI-approved license that does not limit commercial use; and no private sharing outside teams. The general-rules entry terms rendered include 4.b: 'Submissions may use or incorporate information from hand labeling or human prediction of the validation dataset or test data records.'"
    kind: source-reported
    evidence:
      - source_id: source-mmm-2026-official-rules
        locator: "Sections 1-3 (competition-specific terms, competition-specific rules, general rules)"
        support_summary: "The rendered rules state the prize total, team and submission limits, the external-data and AMLT conditions, the winner's obligations, the public-sharing license deeming and the private-sharing ban, plus the 4.b hand-labeling wording as rendered."
      - source_id: source-mmm-2026-official-api
        locator: "maxDailySubmissions; numScoredSubmissions; maxTeamSize"
        support_summary: "The API records 5 submissions per day, 1 scored submission and maximum team size 5, corroborating the page."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Historical competition terms; this render included the competition-specific sections in full, unlike the BirdCLEF 2026 rules render (Foundational-only)."
    limitations: "No competition-specific prohibition on hand labeling appeared in the render; the 4.b clause is recorded as rendered text, not interpreted; the external-data reasonableness criteria were applied by participants, not audited here."
  - id: standings-01
    statement: "The final private leaderboard (3,462 teams per the API; the rendered page ends with the pagination summary '50 - 3462') ranks 1 harry/Harrison Horan 0.1097454, 2 Brendan Carlin 0.1149886, 3 Kevin E R MILLE 0.1160374, 4 Yi Zhang (Xroxa) 0.1172646 and 5 alphawave9 0.1174602 — all GOLD and in the money; exactly 8 teams are in the money (matching the 8 prizes), with gold medals to rank 16 and silver from rank 17; the rendered leaderboard page shows a partial window (ranks 8-48 minus 10, 19, 21, 28 and 33) whose every spot-checked score matches the API exactly, so the API rows are the registered anchor for the top teams; 17 teams carry write-up URLs per the API, and the farid curated index lists 14 of them. All three reviewed write-ups state '3,485 teams' — conflicting with the API/overview/inventory count of 3,462 — recorded unreconciled."
    kind: source-reported
    evidence:
      - source_id: source-mmm-2026-official-leaderboard-api
        locator: "privateLeaderboard top rows; teams array; medal and in-the-money fields"
        support_summary: "The API returns the top-5 rows quoted here, 8 in-the-money teams, gold ranks 1-16 / silver 17-173, and 17 teams with solutionWriteUpUrl entries."
      - source_id: source-mmm-2026-official-leaderboard
        locator: "Final standings render (ranks 8-48 window)"
        support_summary: "The rendered page shows the partial window with scores matching the API for every spot-checked rank and ends with '50 - 3462'."
      - source_id: source-mmm-2026-official-overview
        locator: "Participation panel"
        support_summary: "The rendered overview states 12,252 entrants, 3,767 participants, 3,462 teams and 3,464 submissions."
      - source_id: source-mmm-2026-1st-writeup
        locator: "Header line"
        support_summary: "The 1st-place write-up header states 'Rank: 1st / 3,485 teams'."
      - source_id: source-mmm-2026-2nd-writeup
        locator: "Header line"
        support_summary: "The 2nd-place write-up header states 'Rank: 2nd/3,485 teams'."
      - source_id: source-mmm-2026-3rd-writeup
        locator: "Header line"
        support_summary: "The 3rd-place write-up header states 'Rank: 3rd / 3,485 teams'."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Final standings of a closed, locked, host-verified competition; inspected 2026-12-08; the rendered page omits ranks 1-7 in the inspected fetch, so the API supplies them."
    limitations: "One page render was fetched; the 3,485-vs-3,462 conflict is unreconciled — note the 1st-place author's own README says 3,462 teams in its participation table while its header line says 3,485, so the discrepancy is internal to the author's artifacts as well."
  - id: lesson-01
    statement: "Three mutually incompatible post-processing and model-class philosophies are documented on the same metric by the three reviewed podium accounts. Post-processing risk: the 1st place deliberately sharpened prediction edges as an explicit negative-expected-value gamble (28 first-round games sharpened, 35 projected, P(at least one miss) 65.6%) to raise the chance of a top-8 finish, inside a thread where SQLRockstar derived that any adjustment to a calibrated prediction raises the expected Brier by (p − p̂)²/N and a commenter argued variance can raise P(top 8) even when it lowers expected error; the 2nd place did the opposite, clipping probabilities to [0.02, 0.98] to cap worst-case per-game Brier loss; the 3rd place used milder clips ([0.03, 0.97] men / [0.005, 0.995] women) and instead moved information from prediction markets into Round 1. Model class on small data: the 3rd place reports LR beating XGBoost by ~0.033 CV Brier on ~650-row separate-gender sets and says blending them 'worsened both CV and LB', while the 2nd place reports a successful 60/40 XGB+LR blend on a combined training set with LR also beating XGBoost standalone; the 1st place used a single shallow XGBoost regressor on 3-4 hand-selected differential features. Calibration: the 1st place's isotonic calibration improved CV Brier (total 0.1620 → 0.1590), while the 3rd place reports isotonic calibration failing because its calibrator saw OOF distributions differing from full-model predictions. The bounded lesson: on a ~126-game single-tournament scoring population, the reviewed evidence cannot separate robust procedure from tournament luck — the 2nd place attributes its CV-vs-final gap (~0.19/~0.15 CV vs 0.115 final) to small-sample variance and a 'chalky' 2026, and the 3rd place credits one contrarian championship call with the ~5th-to-3rd move — so each philosophy is edition- and tournament-specific, and the documented disagreements stay unresolved."
    kind: editorial-inference
    evidence:
      - source_id: source-mmm-2026-1st-writeup
        locator: "Philosophy; Post-Processing; Impact of Calibration"
        support_summary: "The write-up states the in-the-money-or-bust framing, the sharpening rule and gamble math, and the calibration-impact table."
      - source_id: source-mmm-2026-sharpening-discussion
        locator: "SQLRockstar derivation; commenter variance/leverage argument; Harrison Horan sharpening post"
        support_summary: "The thread carries the expected-Brier adjustment penalty, the top-8-chance variance argument and the rank-1 author's own sharpening account under a verified badge."
      - source_id: source-mmm-2026-2nd-writeup
        locator: "Models and Algorithms; Validation Strategy — CV–competition gap note"
        support_summary: "The write-up states the clip rationale and the two-part CV-vs-final explanation."
      - source_id: source-mmm-2026-3rd-writeup
        locator: "Summary; What Worked; What Didn't Work; Market Probability Blend; Key Contrarian Calls"
        support_summary: "The write-up states the LR-over-XGBoost and anti-blending findings, the tiered market blend and the contrarian-call attribution."
    supports_claim_refs:
      - solution-mmm-2026-1st#sharpening-01
      - solution-mmm-2026-1st#calibration-01
      - solution-mmm-2026-2nd#ensemble-01
      - solution-mmm-2026-2nd#validation-01
      - solution-mmm-2026-3rd#market-blend-01
      - solution-mmm-2026-3rd#lr-vs-xgb-01
      - solution-mmm-2026-3rd#calibration-conflict-01
      - solution-mmm-2026-3rd#contrarian-01
    reproduction_ids: []
    conditions: "Editorial synthesis of three reviewed accounts plus one community thread; the 2nd-place blend succeeded on a combined training set while the 3rd-place blend failed on separate-gender sets — training-set size, feature count and post-processing differ across the accounts."
    limitations: "Three accounts cannot establish a general procedure; no controlled ablations run across accounts; the 'chalky year' and ~5th-to-3rd attributions are single-tournament author interpretations."
  - id: gaps-01
    statement: "This evidence map is bounded by source gaps: the rendered leaderboard page omits ranks 1-7 (and 10, 19, 21, 28, 33) in the inspected fetch — filled by the API; the 1st-place write-up's Context section renders empty; all three write-ups state 3,485 teams against the official 3,462 (unreconciled, including internally within the 1st-place author's own README); the identical public/private final scores across all 3,462 rows are undocumented; the 3rd-place write-up's feature-pruning counts are internally inconsistent (33→23/19→11 in 'What Worked' vs 33→18/19→8 in the progression table vs final tables of 25/11); the 2nd-place README's clone command names a repository path that returned 404; only 3 of the 17 API-confirmed write-ups were reviewed; the discussion thread's timestamps render relatively only; no training compute is documented for the 1st place and the 2nd/3rd-place resource claims are author-stated; and no reproduction was executed — no dataset, weights or code were downloaded. The upstream resources cited inside the write-ups (raddar's 2025 model notebook, Rob Mulla's 2023 tutorial, the nishaanamin/march-madness-data dataset, sqlrockstar/wncaa-net, barttorvik.com, ESPN BPI, Kalshi, colleyrankings.com, the FiveThirtyEight Elo methodology) were not inspected and remain leads."
    kind: editorial-inference
    evidence:
      - source_id: source-mmm-2026-official-leaderboard
        locator: "Final standings render"
        support_summary: "The rendered window starts at rank 8 and skips 10, 19, 21, 28 and 33; ranks 1-7 are absent from this fetch."
      - source_id: source-mmm-2026-1st-writeup
        locator: "Context section; header line"
        support_summary: "The Context section renders as a heading with no body, and the header states 3,485 teams."
      - source_id: source-mmm-2026-official-leaderboard-api
        locator: "privateLeaderboard/publicLeaderboard comparison; teams array"
        support_summary: "All 3,462 rows carry identical public and private displayScores, and 17 teams carry write-up URLs."
      - source_id: source-mmm-2026-3rd-writeup
        locator: "What Worked item 2; Progression Summary; feature tables"
        support_summary: "The three pruning counts (23/18 final men's features and 11/8 women's) are inconsistent within the source."
      - source_id: source-mmm-2026-2nd-code
        locator: "README clone command vs GitHub API check"
        support_summary: "The README's clone path returned 404 on 2026-12-08 while the write-up-linked repository exists."
      - source_id: source-mmm-2026-official-overview
        locator: "Participation panel"
        support_summary: "The official page records 3,462 teams, against the write-ups' 3,485."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Coverage statement as of the 2026-12-08 inspection pass."
    limitations: "The remaining 14 API-confirmed write-ups (11 beyond the farid index's 14 listed links, plus 3 unlisted) were not inspected and could change the comparative picture."
---

# March Machine Learning Mania 2026: three bracket-forecasting philosophies under a Brier/MSE metric

## At a glance

March Machine Learning Mania 2026 (Kaggle id 130469, February 19 - April 7, 2026; host Kaggle, the twelfth annual edition) asked participants to forecast both the men's and women's 2026 NCAA basketball tournaments by submitting win probabilities for every possible team matchup — not just the selected field — in one combined file scored as a Brier score "equivalent to mean squared error in this context" [claim:task-01][claim:metric-01]. The instructive part is that the three reviewed podium accounts document three mutually incompatible philosophies on the same metric: the 1st-place team (Harrison Horan, team "harry") built a hand-tuned custom rating around the selection committee's seeds, trained a depth-2 XGBoost regressor on 3-4 differential features, isotonic-calibrated it across all games and then "sharpened the edges" as an explicitly negative-expected-value gamble — 28 first-round games, 35 projected, P(at least one miss) 65.6% — "one way to gain an edge on the margins" under an in-the-money-or-bust prize mentality [claim:lesson-01]; the 2nd-place team (Brendan Carlin) blended XGBoost and logistic regression 60/40 on a combined men's + women's training set and clipped predictions to [0.02, 0.98] to cap worst-case Brier loss — the opposite tail philosophy; and the 3rd-place team (Kevin E R MILLE) ran separate-gender logistic-regression pipelines on ~650-row training sets and fused Round 1 probabilities with ESPN BPI, Vegas moneyline and Kalshi market probabilities in a tiered blend. All three scored within 0.0063 of each other (0.1097454 / 0.1149886 / 0.1160374) on a 126-game population that the 2nd-place author himself calls too small to separate skill from a "chalky" tournament year [claim:lesson-01]. This is a small-data tabular case: ~650-1,000 historical tournament games per gender, a single-tournament scoring population, and host-permitted external market data.

**Coverage:** reviewed. Three solution records are registered — 1st (harry/Harrison Horan), 2nd (Brendan Carlin) and 3rd (Kevin E R MILLE) — each backed by its write-up and pinned repository, plus seven official competition sources (overview, data, rules and leaderboard page renders; competition and leaderboard APIs; the meta-Kaggle inventory row), the farid curated discovery index and the SQLRockstar discussion thread 684446 that the 1st-place write-up cites. Official pages were inspected through the r.jina.ai rendering proxy on 2026-12-08; the Kaggle APIs and GitHub repositories were inspected as direct fetches the same day. The API confirms 17 teams published write-ups; the farid index lists 14; only the three reviewed top teams have structured records, and the remaining write-ups are leads, not evidence [claim:gaps-01]. The write-ups' "3,485 teams" count conflicts with the official 3,462 and stays unreconciled [claim:standings-01].

**Suggested first experiment — editorial inference:** before adopting any of the three post-processing philosophies, measure calibration and CV-vs-leaderboard behavior on your own folds: train one logistic-regression baseline and one shallow XGBoost on the same leave-one-season-out folds of tournament games, compare CV Brier, then test one clip variant ([0.02, 0.98]) and one isotonic variant fitted on the same out-of-fold predictions. Stop criterion: if neither variant beats the uncalibrated baseline on both a LOSO check and a random-fold check, do not add post-processing — the reviewed evidence shows a single-tournament score can diverge wildly from CV (the 2nd place's ~0.19/~0.15 CV vs 0.115 final), so one tournament's leaderboard is not a reliable acceptance test. This is a design sketch supported by [claim:lesson-01], not a reproduction, and it presumes access to the historical tournament-game data.

## Evidence summary

Two independent top-team accounts qualified the guide before drafting (1st and 2nd place, both fully rendered on 2026-12-08), and the 3rd-place account was verified as a third independent source. The 1st-place pipeline is a minimalist regressor: efficiency metrics feed a custom harry_Rating (2% trim-mean net efficiency, manual rotowire/EvanMiya injury deductions for 16 named men's injuries, hand-tuned MinMaxScaler multipliers for opponent quality, power conferences and a men-only AP-poll indicator); the model is an XGBoost regressor on the seed, rating and quality-wins differentials (women's adds blocks), validated Leave-One-Season-Out over 2003-2025, isotonic-calibrated on out-of-fold predictions "across all games" (CV Brier 0.1620 → 0.1590), then edge-sharpened [View evidence](#evidence-solution-mmm-2026-1st-rating-01). The 2nd-place pipeline is a disciplined two-model blend: 35 Team1−Team2 difference features built exclusively from competition data (efficiency, Four Factors, margin-of-victory Elo, men-only Massey consensus, seeds, SOS, recent form), XGBoost on raw features and logistic regression on standardized features, blended 60/40 and clipped to [0.02, 0.98]; 10-fold CV estimated 0.1925 (men) / 0.1480 (women) against the 0.1149886 final, which the author attributes to small-sample variance and a chalky 2026 [View evidence](#evidence-solution-mmm-2026-2nd-ensemble-01). The 3rd-place pipeline is a market-informed logistic system: separate-gender LR pipelines on 2015-2025 tournament games (excluding 2020) with backward-eliminated features (25 men / 11 women), LOSO GroupKFold validation (combined CV 0.12352), clipped predictions, and a four-tier blend with Vegas/BPI consensus at 90% (men R1) / 75% (women R1) market weight, then Bradley-Terry tiers from BPI and Kalshi championship odds [View evidence](#evidence-solution-mmm-2026-3rd-market-blend-01). Known gaps (2026-12-08 inspection): the rendered leaderboard page omits the top rows (API-filled), the 1st-place write-up's Context section renders empty, the 3,485-vs-3,462 team-count conflict is unreconciled, the identical public/private final scores are undocumented, the 3rd-place pruning counts are internally inconsistent, and only 3 of 17 write-ups were reviewed [claim:gaps-01].

## Problem, data, and evaluation

The task is pairwise probability forecasting for every possible matchup: each row ID concatenates the season with the two TeamIDs, and the prediction is the probability that the lower TeamId wins; men's TeamIds run 1000-1999 and women's 3000-3999, so the two tournaments share one file without overlap [claim:task-01][claim:format-01]. The data is the classic March Mania stack — seeds since 1984-85, game results since 1984-85 (compact files from 1985 men / 1998 women), box scores since 2003 (men) / 2010 (women), men-only Massey ordinal rankings since 2003, and supplements including coaches and conference affiliations [claim:data-01]. The scored population is small: the reviewed authors state 126 games (63 per 64-team tournament), and the 2nd-place author calls ~63 games per gender "small sample" in his CV-gap analysis [claim:metric-01].

The metric is Mean Squared Error per the API (evaluation algorithm id 291), described by the overview as the Brier score between predicted probabilities and actual outcomes, "equivalent to mean squared error in this context" [claim:metric-01]. The public/private split picture is unusual and partly undocumented: the API records leaderboardPercentage 1, the rendered leaderboard states the private leaderboard uses approximately 99% of the test data, and the final API's public and private rows are identical on all 3,462 teams — the interaction is recorded as a gap [claim:split-01]. Timeline: February 19 start; Selection Sunday March 15; final submission deadline March 19, 2026 4PM UTC (with updated data released in advance); results play out March 19 - April 6 with rescores; the competition deadline is April 7 [claim:timeline-01]. The rules permit external data under "reasonably accessible to all" / "minimal cost" conditions, allow 5 submissions per day with one final submission selected for judging, cap team size at 5, and oblige winners to publish a reproducible methodology; the rendered general rules state submissions "may use or incorporate information from hand labeling or human prediction of the validation dataset or test data records" [claim:rules-01]. Prizes: $50,000 across 8 awards — $10,000 / $8,000 / $7,000 / 5×$5,000 [claim:standings-01].

## Approaches

The 1st-place solution is deliberately minimalist. The author's philosophy is to "let the selection committee do the bulk of the work (i.e. trust seeding differential)" and then patch what the committee misses — continuous team strength rather than ordinal seeds, injuries, matchup-specific advantages [View evidence](#evidence-solution-mmm-2026-1st-rating-01). His harry_Rating starts from a 2% trim-mean season net efficiency, subtracts manual injury deductions for 16 named men's injuries (rotowire statuses prorated 1.0 / 0.75 / 0.5; EvanMiya player-efficiency data hand-entered; women's adjustments opted out), and multiplies by hand-tuned MinMaxScaler factors for opponent-quality tiers (6 / 4 / 2 / 0.25 by seed and tournament participation), a power-conference flag and a men-only AP-poll week-6 top-12 indicator. The model is an XGBoost regressor (4,000 estimators, lr 0.003, max_depth 2) on the seed differential, rating differential and quality-wins differential — women's adds average blocks — with feature-target correlations of 0.5971 / −0.5937 / 0.4603 (men) and 0.7743 (women's rating). The foundation was "a blend of raddar's 2025 kaggle model and Rob Mulla's 2023 tutorial as a starting point" — both upstream resources remain leads [View evidence](#evidence-solution-mmm-2026-1st-rating-01).

The 2nd-place solution is a single combined training set with two model families. All 35 features are Team1−Team2 differences (Team1 = lower TeamID) built exclusively from competition-provided data — no external data — covering season stats, per-100-possessions efficiency (possessions = FGA − OR + TO + 0.475×FTA), Four Factors, shooting splits, counting stats and tempo; Elo recomputed fresh each season (K=20, home advantage 100, 75% mean reversion to 1500) with a margin-of-victory multiplier adapted from FiveThirtyEight's NFL methodology (cited, not inspected); Massey ordinal consensus (mean/median/min over the last two weeks) for men only, with women defaulted to 200; seeds (unseeded default 17); average-opponent win percentage as SOS; and last-10-game form [View evidence](#evidence-solution-mmm-2026-2nd-features-01). XGBoost (300 trees, depth 4, lr 0.05) trains on raw features and logistic regression (C=1.0, lbfgs) on standardized features; the 60/40 blend is clipped to [0.02, 0.98] because "a 0.99 wrong prediction costs (0.99)² = 0.9801 in Brier loss; at 0.98 the cost is 0.9604. Across 63+ games this compounds meaningfully" [View evidence](#evidence-solution-mmm-2026-2nd-ensemble-01).

The 3rd-place solution trusts markets for Round 1 and models for everything else. Separate men's and women's logistic-regression pipelines (median imputation → StandardScaler → lbfgs; men's C=100 with clip [0.03, 0.97], women's C=0.15 with clip [0.005, 0.995]) run on tournament games 2015-2025 excluding 2020 (~669 men / ~646 women rows), with backward-eliminated differential features — 25 men including Colley rank, SRS, non-conference SOS, a Raddar-method GLM quality score, coach PASE and four interactions; 11 women including Elo slope and three interactions [View evidence](#evidence-solution-mmm-2026-3rd-pruning-01). External inputs: Barttorvik (2015-2026), the nishaanamin/march-madness-data dataset, WNCAA NET rankings, ESPN BPI game-specific predictions and Vegas no-vig moneylines scraped March 19, 2026, and Kalshi championship futures (KXMARMAD-26, KXNCAWBB-26-CHAMP) captured March 15, 2026. The tiered blend: Round 1 uses 60% Vegas + 40% BPI consensus at 90% market weight (men) / 75% (women); later rounds use Bradley-Terry strengths from BPI championship odds (75/25 men, 85/15 women) and Kalshi futures (85/15 both), with pure-LR fallback where no market data exists [View evidence](#evidence-solution-mmm-2026-3rd-market-blend-01).

## Validation strategy

The three accounts use three different validation designs, which matters because they disagree downstream. The 1st place validated Leave-One-Season-Out over the 2003-2025 seasons and fitted the isotonic calibrator on out-of-fold predictions "across all games, so not specific to season" [View evidence](#evidence-solution-mmm-2026-1st-calibration-01). The 2nd place ran plain 10-fold cross-validation on neg_brier_score over the combined set with no season grouping — seasons can mix across folds — and reports per-gender CV means with standard deviations but no CV-to-leaderboard correlation [View evidence](#evidence-solution-mmm-2026-2nd-validation-01). The 3rd place used LOSO via GroupKFold(n_splits=10) grouped by season over 2015-2025 (excluding 2020), confirmed recency weighting hurts LR through ablation, and reports final LOSO CV Brier of 0.11199 (men) / 0.13506 (women) / 0.12352 (combined) without comparing it to the leaderboard [View evidence](#evidence-solution-mmm-2026-3rd-validation-01). The 2nd-place author is the only reviewed account to analyze the CV-vs-final gap explicitly: his CV estimates (~0.19 men / ~0.15 women) sat far above the 0.1149886 final, which he attributes to small-sample variance and a historically low-upset 2026, calling the CV figures "the more reliable estimate of what this ensemble will produce in an average tournament year" [claim:lesson-01].

## Top-solution comparison

| Rank | Team | Score (private) | Base recipe | Validation | Decisive technique |
| --- | --- | --- | --- | --- | --- |
| 1 | harry (Harrison Horan) | 0.1097454 | Hand-tuned harry_Rating + depth-2 XGBoost regressor on 3-4 differential features | LOSO CV 2003-2025 (grouped by season); isotonic calibration on all-games OOF | Isotonic calibration (CV 0.1620 → 0.1590) + negative-EV edge sharpening (28 R1 games; P(≥1 miss) 65.6%) |
| 2 | Brendan Carlin | 0.1149886 | 60/40 XGB+LR blend on combined M+W set; 35 difference features; competition data only | 10-fold CV (no season grouping); CV-gap analysis | [0.02, 0.98] probability clipping; MOV-Elo and Massey-consensus features |
| 3 | Kevin E R MILLE | 0.1160374 | Separate-gender LR pipelines; backward-eliminated features (25 M / 11 W) | LOSO GroupKFold by season, 2015-2025 excl. 2020 | Tiered market blend (Vegas/BPI R1 at 90%/75%; BPI + Kalshi Bradley-Terry tiers) |

The accounts diverge on three axes at once. External data: none (2nd) versus partial injury/rating data (1st) versus heavy market data (3rd) — all under the rules' external-data conditions [claim:rules-01]. Model class: single shallow XGBoost (1st), XGB+LR blend (2nd), LR-only with an explicit anti-blending stance (3rd). Post-processing risk: sharpen the extremes as a negative-EV gamble (1st), clip the extremes to cap tail loss (2nd), mild clips plus market fusion (3rd). The score spread is 0.0063 across the three, on a 126-game population where the 2nd place's own analysis says variance dominates [claim:lesson-01].

## Decisive techniques and evidence

Three techniques carry the comparative weight, and each is contested within this evidence map. First, probability calibration: the 1st place reports isotonic calibration on all-games OOF predictions improving CV Brier from 0.1620 to 0.1590 (men 0.1850 → 0.1822, women 0.1390 → 0.1357) [View evidence](#evidence-solution-mmm-2026-1st-calibration-01); the 3rd place reports isotonic calibration failing because the calibrator was "trained on OOF distributions which differ from full-model predictions" [View evidence](#evidence-solution-mmm-2026-3rd-calibration-conflict-01). The fit-scope difference is the candidate explanation, but neither author documents the other's setup, so the disagreement stays open. Second, blending across model families: the 2nd place reports the 60/40 XGB+LR blend beating both components' CV (0.1925 men / 0.1480 women vs LR 0.1903/0.1425 and XGB 0.2009/0.1552) [View evidence](#evidence-solution-mmm-2026-2nd-validation-01); the 3rd place reports "Ensembling LR + XGB — Worsened both CV and LB. Don't blend fundamentally different model types on small data" [View evidence](#evidence-solution-mmm-2026-3rd-lr-vs-xgb-01). The documented difference is training-set construction: one combined set versus separate ~650-row gender sets. Third, prediction markets: the 3rd place's tiered blend is his winning path's endpoint (rounds 51-52, CV 0.125 → 0.124), and he credits the Michigan championship call above Vegas with "likely mov[ing] us from ~5th to 3rd" [View evidence](#evidence-solution-mmm-2026-3rd-contrarian-01); the 1st place lists incorporating betting/predictive-market odds as a missed opportunity — "This makes a ton of sense, but I just didn't take the time to do it" [View evidence](#evidence-solution-mmm-2026-1st-failures-01).

Smaller documented items: the 3rd place's backward elimination was "the single biggest CV improvement" (−0.007 in one round) [View evidence](#evidence-solution-mmm-2026-3rd-pruning-01); his carry-over Elo (75% of end-of-season strength) and Colley/SRS ratings added orthogonal signal; the 2nd place's margin-of-victory Elo and men-only Massey consensus were his strongest non-seed signals; the 1st place's thread post adds that the bracket visualizer showed the sharpening strategy "so far... improved my score by .00011" — a mid-competition observation, not a final ablation [View evidence](#evidence-solution-mmm-2026-1st-sharpening-01).

## Unsuccessful approaches

The 1st place reports "pretty much every feature other than the ones I used" made the model worse (examples: rebound and free-throw rate) and that rewarding recent performance did not work; he also lists Optuna (still being learned), coaching impact (unexplored) and market odds (not pursued) as opportunities left on the table [View evidence](#evidence-solution-mmm-2026-1st-failures-01). The 2nd place documents one failed configuration — XGBoost at max_depth 6 or 8 overfit the ~1,000-game training set, with depth 4 the ceiling — plus four acknowledged gaps (empirical blend ratio, no women's Massey, no upset-pairing priors, single combined model) [View evidence](#evidence-solution-mmm-2026-2nd-failures-01). The 3rd place documents the longest failure list: XGBoost/LightGBM for Stage 2, LR+XGB ensembling, stacking individually-helpful features, recency weighting for LR, pre-2015 training data (Barttorvik NaN shift), isotonic calibration, the MSE objective for XGBoost, and polynomial/ElasticNet/bagging/KNN/tier-split approaches — "all noise or worse after 10+ rounds of ablation" [View evidence](#evidence-solution-mmm-2026-3rd-failures-01). All are author-reported summaries, not measured cross-account ablations.

## Compute and reproducibility

All three solutions are code-available but unexecuted, and none documents training compute beyond author statements. The 1st place's MIT-licensed repository (pinned at c4db013, inspected 2026-12-08) bundles the full pipeline, the winning submission CSV and three external injury/rating CSVs; the README claims the output "matches the winning submission"; no runtime or hardware appears anywhere in his artifacts [View evidence](#evidence-solution-mmm-2026-1st-reproducibility-01). The 2nd place's repository (pinned at 401bcf8, no license) states Python 3.9+, ~4 GB RAM and ~5 minutes runtime, with a deterministic pipeline (random_state=42) whose re-run is claimed bit-for-bit identical to the 2nd-place submission, "verified by diff"; its README clone command names a path that returned 404 on 2026-12-08 while the write-up-linked repository is the verified one [View evidence](#evidence-solution-mmm-2026-2nd-reproducibility-01). The 3rd place's repository (pinned at 63c10d4, no license) bundles the seven-file incremental pipeline and all external datasets (Barttorvik, KenPom, EvanMiya, AP poll, Coach Results, Kalshi odds, WNCAA NET, team-ID mappings), claims no GPU and a full pipeline under 30 seconds, and documents a winning-submission regeneration command; exact reproduction depends on the bundled March 15/19, 2026 market snapshots [View evidence](#evidence-solution-mmm-2026-3rd-reproducibility-01). The rules' winner obligation — publish a methodology with a reproducible repository link — is visibly met by all three teams.

## Bounded lesson

On a ~126-game single-tournament scoring population, the reviewed evidence cannot separate robust procedure from tournament luck, and the three podium accounts prove it from three directions. The 1st place won while documenting a post-processing step as negative expected value — a deliberate variance play against an in-the-money-or-bust prize structure, inside a thread where the expected-Brier penalty of any calibrated-prediction adjustment was derived on the spot [claim:lesson-01]. The 2nd place won while stating his CV estimates (~0.19/~0.15) were far worse than his final score (0.115) and attributing the difference to a chalky year and small samples — explicitly warning the CV figures, not the final score, are the average-year expectation. The 3rd place reached the podium while crediting one contrarian championship call with the ~5th-to-3rd move. The bounded lesson for a participant: the calibration, blending and market-fusion choices are all edition- and tournament-specific in this evidence; what transfers is the discipline — pinned deterministic pipelines, LOSO validation on historical seasons, explicit CV-vs-leaderboard gap analysis, and published reproducibility — not any single post-processing philosophy.

## Suggested first experiment

Train one logistic-regression baseline and one shallow XGBoost on the same leave-one-season-out folds of historical tournament games (the 3rd-place design: GroupKFold by season, ~650 rows per gender), compare CV Brier, then test two post-processing variants on the identical out-of-fold predictions: probability clipping to [0.02, 0.98] (the 2nd-place choice) and isotonic calibration fitted on those same OOF predictions (the 1st-place choice). Stop criterion: if neither variant beats the uncalibrated baseline on both the LOSO check and a random-fold sanity check, do not add post-processing — and treat any single-tournament leaderboard confirmation as noise-prone, since the 2nd place's own analysis shows one tournament can move the score by ~0.08 from CV expectations [View evidence](#evidence-solution-mmm-2026-2nd-validation-01). This is a design sketch supported by [claim:lesson-01], not a reproduction; it presumes the historical game data and a submission budget, and market fusion (the 3rd-place path) is not testable this way because the market snapshots are edition-specific.

## Transferable lessons and limits

- Calibration is contested within this evidence: isotonic helped the 1st place's CV (0.1620 → 0.1590) but failed the 3rd place's pipeline; the documented candidate difference is what the calibrator saw (all-games OOF vs OOF-vs-full-model mismatch), not proven.
- XGB+LR blending worked for the 2nd place on a combined training set and "worsened both CV and LB" for the 3rd place on separate ~650-row sets; training-set size, feature count and post-processing differ, so neither conclusion generalizes on this evidence.
- The negative-EV sharpening gamble is prize-structure-specific: it accepts a documented expected-Brier penalty ((p − p̂)²/N per adjusted game, 65.6% miss probability across 35 sharpened games) to raise P(top 8). The 2nd place's clipping is the opposite tail policy. Do not transplant either without the prize structure that motivated it.
- LOSO validation by season is the common reviewed design (1st and 3rd); the 2nd place's ungrouped 10-fold CV mixes seasons across folds and still produced a usable signal — fold design matters less here than the CV-gap analysis the 2nd place performed.
- Market fusion (BPI/Vegas/Kalshi) was permitted by the rendered external-data rules and decisive for the 3rd place, but depends on edition-specific snapshots; the 1st place explicitly did not pursue it.
- The women's side of this competition is structurally information-poorer: Massey ordinals are men-only per the official data page, the 2nd place defaults women to 200, and the 1st place opted out of women's injury adjustments.
- No reviewed team documents training hardware or hours; the 2nd (~4 GB RAM, ~5 min) and 3rd (<30 s, no GPU) claims are author-stated requirements for the final pipeline run, not measured receipts.
- The 3,485-vs-3,462 team-count conflict and the identical public/private final scores stay unreconciled; neither affects the ranked scores, which are API-anchored.

## Source limitations

- The rendered leaderboard page omits ranks 1-7 (and 10, 19, 21, 28, 33) in the single 2026-12-08 fetch; the leaderboard API fully covers the standings and agrees with every spot-checked rendered row, so the top rows are API-anchored.
- All three write-ups state "3,485 teams" against the official API/overview/inventory count of 3,462; the 1st-place author's own README contains both numbers (header 3,485, participation table 3,462). Recorded unreconciled.
- The final leaderboard API's public and private rows are identical on all 3,462 teams while the API records leaderboardPercentage 1 and the rendered page states private ≈ 99%; no inspected source explains the identity — recorded as a gap.
- The 1st-place write-up's Context section renders empty; its "## Mistakes & Opportunities" and feature tables render fully otherwise.
- The 3rd-place write-up's pruning counts are internally inconsistent (33→23/19→11 vs 33→18/19→8 vs final tables 25/11); recorded unreconciled.
- The 2nd-place README's clone command names github.com/BrendanCarlin/march-mania-2026.git, which returned 404 on 2026-12-08; the write-up-linked repository (march-mania-2026-2nd-place) is the verified one at the pinned revision.
- The 1st-place GitHub repository is not linked from the Kaggle write-up; attribution rests on the API rank-1 member identity (harrisonhoran) and the README's link to the same write-up URL. The kevinermille ↔ kevin1000 handle equivalence for the 3rd place rests on the write-up's own repository link.
- Only 3 of the 17 API-confirmed write-ups were reviewed; the farid index lists 14 links; the remaining accounts are leads, not evidence.
- The discussion thread 684446 renders relative timestamps only ("8 months ago"); commenter identities beyond the badged authors (SQLRockstar "21st", Harrison Horan "1st") are not independently verified; @cyanter is quoted within the thread, not established as a poster in the inspected render.
- Upstream resources cited inside the write-ups (raddar's 2025 model notebook, Rob Mulla's 2023 tutorial, nishaanamin/march-madness-data, sqlrockstar/wncaa-net, barttorvik.com, ESPN BPI, Kalshi, colleyrankings.com, the FiveThirtyEight Elo methodology, the Brier 1950 and Four Factors references) were not inspected and remain leads.
- Kaggle page renders were fetched through the r.jina.ai proxy at ~12s pacing after direct fetches returned the bot-gated reCAPTCHA shell (recorded per source); GitHub repositories and Kaggle APIs were fetched directly. No data, weights, notebooks or code were downloaded or executed for this record.

## Unresolved questions

- Why do the final public and private leaderboard scores agree on all 3,462 rows when the public share is 1% and the private share is ~99% — did the final rescore collapse the split, or is the API reporting one scored leaderboard twice?
- Where does the write-ups' "3,485 teams" figure come from (a mid-competition count? a different registration snapshot?) given the official 3,462 and the 1st-place README's internal conflict?
- Does isotonic calibration actually transfer, and does fit scope (all-games OOF vs OOF-vs-full-model mismatch) explain the 1st-vs-3rd disagreement — neither account documents the other's setup?
- Would the 3rd-place LR+XGB anti-blending conclusion hold on a combined training set, and would the 2nd-place blend survive separate-gender ~650-row sets? Neither account tests the other's configuration.
- What did the other 14 API-confirmed write-up teams do — in particular, did any other team use market data, and under what rules disclosure?
- How did the periodic rescores during March 19 - April 6 interact with submission selection, given the "select the one submission you want to count" instruction?
- What training compute did any of the three teams use, and does the 2nd-place bit-for-bit claim hold when re-run?

## Sources, gaps, and corrections

Sources registered for this record: the competition API and leaderboard API (direct JSON GETs); the official overview, data, rules and leaderboard page renders; the meta-Kaggle inventory row for id 130469; the farid curated discovery index; the 1st-, 2nd- and 3rd-place write-ups and their pinned GitHub repositories; and the SQLRockstar discussion thread 684446 cited by the 1st-place write-up. All were inspected live on 2026-12-08 (r.jina.ai rendering proxy for Kaggle pages at ~12s pacing; direct curl for the Kaggle APIs, GitHub and raw.githubusercontent.com); access status, locator notes and dated render states are recorded per source. At draft time no overlay row was added, the guide-card published count was unchanged, and no inventory level/label/status was flipped — the publication flip (status, editorial_status, reviewer receipts, solution statuses, overlay row, guide-card count) was applied by the editorial lead as a mechanical post-approval commit. This record was originally a pre-publication draft in editorial review with null reviewer receipts, per the Level 2 draft convention; it is now published, with the reviewer receipts recorded in the frontmatter.