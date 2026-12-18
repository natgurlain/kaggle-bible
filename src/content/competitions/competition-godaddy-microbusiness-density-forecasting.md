---
# Competition guide — see templates/competition.md and docs/content-model.md.
# Published after exact-head independent review per docs/editorial-workflow.md;
# reviewer identity and date are recorded in the frontmatter below.
schema_version: 1
id: competition-godaddy-microbusiness-density-forecasting
slug: godaddy-microbusiness-density-forecasting
status: published
title: GoDaddy - Microbusiness Density Forecasting
summary: >-
  A Level 2 evidence map of the four documented top solutions for forecasting US county
  microbusiness density: linear-regression projection from an overfit public-LB baseline,
  data-cleaned XGBoost with outlier reversion, a GRU month-ratio multiplier model with
  leaderboard-probing post-processing, and handcrafted trend constants — converging on simple
  models plus probing and data-quality handling, with official final SMAPE scores available.
short_summary: "US county microbusiness density forecasting: linear trends, outlier-cleaned XGBoost, GRU ratios, and post-processing under SMAPE."
reviewed_by: review-godaddy-213 subagent qwen4-35b-a3b
reviewed_at: '2026-12-07'
meta_kaggle_id: '41881'
kaggle_bible_completeness_level: 2
kaggle_bible_completeness_label: evidence-map
editorial_status: published
kaggle_slug: godaddy-microbusiness-density-forecasting
competition_url: https://www.kaggle.com/competitions/godaddy-microbusiness-density-forecasting
end_date: '2023-06-16'
coverage: reviewed
modalities:
  - tabular
tasks:
  - forecasting
dataset_characteristics:
  - temporal
  - grouped-entities
metrics:
  - id: smape
    name: Symmetric Mean Absolute Percentage Error (SMAPE)
    direction: minimize
    aggregation: >-
      Kaggle evaluates submissions with SMAPE between forecasts and actual values, defining
      SMAPE as 0 when the actual and predicted values are both 0; winners are determined solely
      by private-leaderboard ranking (approximately 88% of the test data).
    source_id: source-godaddy-official-overview
solution_ids:
  - solution-godaddy-1st
  - solution-godaddy-2nd
  - solution-godaddy-3rd
  - solution-godaddy-4th
practice_ids:
  - practice-metric-difference-anchoring
source_ids:
  - source-godaddy-official-overview
  - source-godaddy-official-meta
  - source-godaddy-official-data
  - source-godaddy-official-rules
  - source-godaddy-official-leaderboard
  - source-godaddy-1st-writeup
  - source-godaddy-1st-prize-submit
  - source-godaddy-snafu
  - source-godaddy-2nd-writeup
  - source-godaddy-3rd-writeup
  - source-godaddy-4th-writeup
  - source-godaddy-discovery-index
claims:
  - id: task-01
    statement: >-
      GoDaddy - Microbusiness Density Forecasting (Kaggle id 41881, December 2022 – June 2023)
      asked participants to forecast monthly microbusiness density for US counties; the
      first-place author describes the target as the density of GoDaddy-registered internet
      domains per adult population (a two-year-lagged census measure) across 3,135 counties,
      with training history from August 2019 through December 2022.
    kind: source-reported
    evidence:
      - source_id: source-godaddy-official-overview
        locator: Description section
        support_summary: The overview describes forecasting county-level microbusiness density using the host's Venture Forward microbusiness data.
      - source_id: source-godaddy-official-data
        locator: Dataset Description
        support_summary: The data page frames the challenge as forecasting microbusiness activity across US counties as measured by density.
      - source_id: source-godaddy-1st-writeup
        locator: Introduction section
        support_summary: The author describes 3,135 counties, density as registered GoDaddy domains per adult population with a two-year-lagged census, and August 2019 – December 2022 training history.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Historical Kaggle competition framing; the county count and date range are author-reported.
    limitations: Does not establish any solution's validation recipe or reproducibility; the official pages do not state the county count.
  - id: metric-01
    statement: >-
      Submissions were evaluated on SMAPE (Symmetric Mean Absolute Percentage Error), minimized,
      with Kaggle defining SMAPE as 0 when the actual and predicted values are both 0; winners
      were determined solely by private-leaderboard ranking.
    kind: source-reported
    evidence:
      - source_id: source-godaddy-official-overview
        locator: Evaluation section
        support_summary: The overview states submissions are evaluated on SMAPE and defines the both-zero case.
      - source_id: source-godaddy-official-meta
        locator: evaluationAlgorithm and leaderboardPercentage JSON fields
        support_summary: The API names SMAPE as the evaluation algorithm and records a 12% public leaderboard share.
      - source_id: source-godaddy-official-rules
        locator: B.9 Determining Winners
        support_summary: The rules state potential winners are determined solely by the private leaderboard ranking.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Historical competition metric; the API's evaluationAlgorithm state is LEGACY.
    limitations: The inspected sources do not publish per-month metric decompositions.
  - id: closed-01
    statement: >-
      The competition closed after the 2023-03-14 final-submission deadline with monthly rescore
      updates; the Kaggle API records the deadline as 2023-06-16T23:59:00Z with the final
      leaderboard verified, while the overview timeline names 2023-06-14 as the competition end
      date (winner's announcement); the leaderboard page states the competition has completed and
      reflects final standings.
    kind: source-reported
    evidence:
      - source_id: source-godaddy-official-meta
        locator: deadline and finalLeaderboardHasBeenVerified JSON fields
        support_summary: The API records the 2023-06-16 deadline and the verified-final-leaderboard flag.
      - source_id: source-godaddy-official-overview
        locator: Timeline section
        support_summary: The overview lists the 2023-03-14 final submission deadline, monthly rescore updates, and 2023-06-14 as the end date (winner's announcement).
      - source_id: source-godaddy-official-leaderboard
        locator: Leaderboard completion banner
        support_summary: The leaderboard page states the competition has completed and the leaderboard reflects the final standings.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Official lifecycle records; the two-day difference between the overview end date and the API deadline is recorded without reconciliation.
    limitations: A completed leaderboard is not a future-time generalization test.
  - id: split-01
    statement: >-
      During the active phase only the most recent month of data was used for the public
      leaderboard; older test months were published in revealed_test.csv (one copy expected
      mid-February); the private leaderboard uses approximately 88% of the test data; forecasts
      were static — submissions were rescored monthly as new data arrived but notebooks were not
      rerun.
    kind: source-reported
    evidence:
      - source_id: source-godaddy-official-overview
        locator: Submission File section
        support_summary: The overview states the submission file remained unchanged and that during the active phase only the most recent month of data was used for the public leaderboard.
      - source_id: source-godaddy-official-data
        locator: Dataset Description and revealed_test.csv description
        support_summary: The data page describes static forecasts, monthly rescores without rerunning notebooks, and revealed_test.csv publishing older test months in mid-February.
      - source_id: source-godaddy-official-leaderboard
        locator: Split description line
        support_summary: The leaderboard page states the private leaderboard is calculated with approximately 88% of the test data.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Historical scoring structure re-inspected 2026-12-07.
    limitations: The inspected sources do not enumerate which months the final rescored leaderboard covered beyond March–May 2023; the API's totalSolutionRows (25,080) is recorded without a stated month mapping.
  - id: horizon-01
    statement: >-
      The third-place author describes the public leaderboard as one future month and the private
      leaderboard as three future months (March, April, May 2023) with a two-month gap between the
      December 2022 training end and the test start; the first-place author describes predicting
      3-, 4-, and 5-month lookaheads for March, April, and May 2023.
    kind: source-reported
    evidence:
      - source_id: source-godaddy-3rd-writeup
        locator: Opening paragraph of the GRU section
        support_summary: The author states the public LB is one future month and the private LB three future months with a 2-month gap between train and test.
      - source_id: source-godaddy-1st-writeup
        locator: Introduction section
        support_summary: The author describes predicting 3, 4, and 5 months lookahead for mar/apr/may 2023 per county.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Author descriptions of the scoring windows; the two accounts agree on the March–May 2023 horizon.
    limitations: The official pages do not restate the month mapping.
  - id: data-01
    statement: >-
      The Data tab lists five CSV files totalling 11.39 MB — train.csv (row_id, cfips,
      county_name, state_name, first_day_of_month, the microbusiness_density target computed with
      two-year-lagged population, and raw active counts not provided for test), sample_submission.csv
      and test.csv (unchanging throughout), revealed_test.csv (older test months, schema matching
      train.csv), and census_starter.csv (American Community Survey percentage columns with
      two-year lags).
    kind: source-reported
    evidence:
      - source_id: source-godaddy-official-data
        locator: Files list, column descriptions, Size section
        support_summary: The data page lists the five files with the columns above, reports 11.39 MB total, and describes the target's two-year population lag.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Historical Data tab re-inspected 2026-12-07 through a rendering proxy; the files were not downloaded or analyzed.
    limitations: The page does not state the county count, training date range, or the final scored months.
  - id: data-quality-01
    statement: >-
      December 2022 revealed-test numbers were disputed by the community — the first-place author's
      analysis compares revealed_test.csv December 2022 values against the public GoDaddy Venture
      Forward county file (excluding cfips 2195, 2275, 15005) and reports dec/dec SMAPE of 0.639
      versus 0.00 agreement for every other month; a commenter reports 631 cfips with differing
      December active counts, including 2–3x discrepancies; the first-place author reports the snafu
      impaired leaderboard overfitting, shrinking his lead over the top 20 from about 0.2 to about
      0.08; the second-place author reports hosts acknowledged a January 2021 methodology change.
    kind: source-reported
    evidence:
      - source_id: source-godaddy-snafu
        locator: Post body code block and comment thread
        support_summary: The author's analysis reports dec/dec SMAPE 0.639 versus 0.00 for other months; a commenter reports 631 cfips with differing December active counts and 2–3x discrepancies.
      - source_id: source-godaddy-1st-writeup
        locator: Insights section, first bullet
        support_summary: The author describes the dec22/jan23 snafu as 60% incorrect data measured by SMAPE and reports the impaired lead over the top 20 (~0.2 → ~0.08).
      - source_id: source-godaddy-2nd-writeup
        locator: Data-quality section
        support_summary: The author reports hosts acknowledged a January 2021 methodology change leading to jumps in the data.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Community analysis and author accounts re-inspected 2026-12-07; the 60%-incorrect-data figure is the first-place author's SMAPE-measured characterization.
    limitations: No official resolution appears in the inspected thread; the Venture Forward dataset referenced in the analysis was not fetched; the lead figures are recollection without published snapshots.
  - id: rules-01
    statement: >-
      The rules capped teams at five, allowed five submissions per day and up to two final
      submissions for judging, limited Competition Data to non-commercial use and academic
      research, required External Data to be publicly available, equally accessible, and free,
      permitted automated machine-learning tools subject to license obligations, and set a
      non-exclusive winner license.
    kind: source-reported
    evidence:
      - source_id: source-godaddy-official-rules
        locator: Team Limits; Submission Limits; A.1 Winner License; A.2 AMLT; B.7 Competition Data; DATA ACCESS AND USE
        support_summary: The rules state the team and submission limits, the non-exclusive winner license, the AMLT terms, the non-commercial data-use terms, and the external-data availability requirements.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Historical contest terms re-inspected 2026-12-07.
    limitations: Not legal advice; does not summarize every eligibility condition in the linked rules.
  - id: prizes-01
    statement: >-
      The competition offered $60,000 in prizes across six tiers ($20,000, $15,000, $10,000, and
      three $5,000 prizes); the API records numPrizes 6 and reward USD 60000.
    kind: source-reported
    evidence:
      - source_id: source-godaddy-official-overview
        locator: Prizes section
        support_summary: The overview lists the six prize amounts.
      - source_id: source-godaddy-official-rules
        locator: Competition-Specific Terms prize block
        support_summary: The rules state the $60,000 total and the six-tier breakdown.
      - source_id: source-godaddy-official-meta
        locator: numPrizes and reward JSON fields
        support_summary: The API records six prizes and a USD 60000 reward.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Historical prize structure.
    limitations: Prize-payout mechanics are covered in the first-place solution record, not in the official pages.
  - id: participation-01
    statement: >-
      The overview reports 14,495 entrants, 3,834 participants, 3,547 teams, and 6,088
      submissions; the API records matching totals (totalJoinedUsers 14495, totalCompetitors 3834,
      totalTeams 3547, totalSubmissions 6088).
    kind: source-reported
    evidence:
      - source_id: source-godaddy-official-overview
        locator: Participation section
        support_summary: The overview lists the participation counts.
      - source_id: source-godaddy-official-meta
        locator: totalJoinedUsers, totalCompetitors, totalTeams, totalSubmissions JSON fields
        support_summary: The API records matching participation totals.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Historical participation counts as rendered on 2026-12-07.
    limitations: Counts are as displayed at close.
  - id: approach-1st-01
    statement: >-
      kaggleqrdl (first place) took a baseline prediction for the January public leaderboard by
      overfitting it and used three sklearn LinearRegression feature sets to project 2–4 month-ahead
      county density into March–May 2023, selecting features by cross-validation on the last
      possible window with early stopping on greedy selection; the author reports linear regression
      beat the many alternatives tried and that rounding based on active/population was a must while
      clipping did not help.
    kind: source-reported
    evidence:
      - source_id: source-godaddy-1st-writeup
        locator: Method section and Insights bullets
        support_summary: The author describes the overfit-January baseline, the three LinearRegression feature sets, last-window CV selection, early stopping, and the rounding/clipping findings.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Author's reported pipeline; no hyperparameters or numeric scores are published.
    limitations: The process-of-elimination account is qualitative, not a controlled ablation.
  - id: approach-2nd-01
    statement: >-
      Daniel Phalen (second place) framed the competition as a data-quality problem and combined
      public-LB probing of about 100 CFIPS, reversion of outlier counties, continuous-contract-style
      smoothing of active-count jumps (inspired by GiBa's notebook and reported as the best CV among
      those tried), and an XGBoost model trained recursively on 1-month-ahead change with prior-year
      census features; a ~5,000 population cut and integer rounding helped a bit.
    kind: source-reported
    evidence:
      - source_id: source-godaddy-2nd-writeup
        locator: Data-quality, Public leaderboard, and Continuous Model sections
        support_summary: The author describes the probing, reversion, smoothing, and XGBoost components with the feature list and the population-cut and rounding notes.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Author's reported pipeline; no numeric CV or public-LB values are published.
    limitations: The reversion method's details are not fully specified.
  - id: approach-3rd-01
    statement: >-
      Chris Deotte (third place) predicted month-over-month multipliers with a TensorFlow GRU
      (3 × 8-unit layers, Dense(5, linear), Adam 1e-4, MSE) on census-adjusted county series — 18
      series per county, 56,000 total, top-90% largest counties only, 12 train / 5 valid ratios,
      GroupKFold keeping county series together — inferring recursively from the December 2022 last
      value and post-processing the first ratio with LB probing (1.0045); his final two submissions
      were GRU with post-processing (3rd) and a linear model with post-processing (10th).
    kind: source-reported
    evidence:
      - source_id: source-godaddy-3rd-writeup
        locator: Steps 1–6 and More Solution Models sections
        support_summary: The author describes each pipeline step, the GRU architecture, the probing-derived 1.0045 ratio, and the two final submissions.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Author's reported pipeline; the write-up states the pre-post-processing placement inconsistently (15th in one passage, 12th in another).
    limitations: No numeric scores are published; hyperparameters beyond the shown architecture are not reported.
  - id: approach-4th-01
    statement: >-
      Vitaly Kudelya (fourth place) estimated next-month trend as weighted combinations of clipped
      multiplication constants (1–1.006; 1.012 two months forward) at 21 active-quantile groups,
      state, and county levels applied to the last density value, used the best public submission as
      a starting point, submitted a positive/negative pair, applied a May seasonality adjustment,
      and handled small counties by size; his CV found complicated gradient boosting not
      significantly better than simple approaches.
    kind: source-reported
    evidence:
      - source_id: source-godaddy-4th-writeup
        locator: Trend, submission-strategy, May Seasonality, and small-county sections
        support_summary: The author describes the trend constants and formula, the submission pair, the May adjustment, the size-based county handling, and the CV observation.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Strategy write-up posted at the final-submission deadline (2023-03-14); no code link or numeric scores.
    limitations: The fit procedure for the constants is not documented; the CV observation is qualitative.
  - id: final-scores-01
    statement: >-
      The completed leaderboard lists final-standings SMAPE scores of 3.7877 (rank 1, kaggleqrdl),
      3.8307 (rank 2, Daniel Phalen), 3.8405 (rank 3, Chris Deotte), and 3.8662 (rank 4, Vitaly
      Kudelya), each row linking to the corresponding write-up.
    kind: source-reported
    evidence:
      - source_id: source-godaddy-official-leaderboard
        locator: Final standings rows 1–4, score column and write-up links
        support_summary: The completed leaderboard shows the four scores with gold medals and links to each team's write-up.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: >-
      Final-standings render of the completed leaderboard (private split, approximately 88% of test
      data). The rendered score column carries no explicit split label; the reading is corroborated
      by the stated ~88% private share, the API's 12% public share, the rules' private-leaderboard
      winner determination, and write-up titles elsewhere on the page whose stated private ranks
      match the rendered rows.
    limitations: Scores are not decomposed by forecast month; authors do not restate them in their write-ups.
  - id: validation-01
    statement: >-
      The four validation accounts are asymmetric — the third-place author documents a GroupKFold
      protocol over county series (13 training months predicting 5) without numeric values; the
      first-place author documents last-window cross-validation and many-window falsification for
      feature selection without values; the second-place author recommends walk-forward CV with data
      cleaning inside the model but documents no windows; the fourth-place author reports CV
      conclusions without documenting the split. No two accounts share a numeric result, so the
      reports cannot be compared on validation.
    kind: editorial-inference
    evidence:
      - source_id: source-godaddy-3rd-writeup
        locator: Step 5 GroupKFold section
        support_summary: The author documents the county-grouped fold protocol without numeric scores.
      - source_id: source-godaddy-1st-writeup
        locator: Method and Insights sections
        support_summary: The author documents last-window CV and many-window falsification without numeric scores.
      - source_id: source-godaddy-2nd-writeup
        locator: Continuous Model section and comment thread
        support_summary: The author describes a CV environment and recommends walk-forward CV without documenting windows or values.
      - source_id: source-godaddy-4th-writeup
        locator: Trend section opening
        support_summary: The author reports CV conclusions without documenting the split or values.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Editorial comparison of the four re-inspected reports (2026-12-07).
    limitations: This does not establish which validation was more predictive of the private leaderboard; no numeric scores exist in any report.
  - id: convergence-01
    statement: >-
      The four documented top approaches converge on simple models plus leaderboard probing and
      data-quality handling rather than complex models — linear-regression projection (first),
      smoothed XGBoost with outlier reversion (second), an 8-unit GRU multiplier model (third), and
      handcrafted trend constants (fourth); three of the four authors describe public-leaderboard
      probing, and the first- and fourth-place authors report complex boosting or deep-learning
      alternatives underperforming or overfitting in cross-validation.
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - solution-godaddy-1st#model-choice-01
      - solution-godaddy-1st#lb-probing-01
      - solution-godaddy-2nd#approach-01
      - solution-godaddy-3rd#probing-postprocess-01
      - solution-godaddy-4th#cv-observation-01
      - solution-godaddy-4th#trend-01
    reproduction_ids: []
    conditions: Editorial synthesis of the four re-inspected write-ups (2026-12-07).
    limitations: None of these is a controlled ablation; no shared numeric validation exists; the pattern is a placement observation, not a measured causal claim.
  - id: differentiation-01
    statement: >-
      The reviewed evidence describes GoDaddy as a single-level county panel — 3,135 counties over
      41 historical months per the write-ups — with a static three-month-ahead forecast scored by
      the relative SMAPE metric, documented data-quality events, and no hierarchy aggregation; none
      of the four write-ups reports hardware or runtime, and the documented models are small
      (linear regression, an 8-unit GRU, handcrafted constants), consistent with modest compute
      though unmeasured.
    kind: editorial-inference
    evidence:
      - source_id: source-godaddy-3rd-writeup
        locator: Original Train Data section and opening paragraph
        support_summary: The author states 41 historical months for each of 3,135 counties and the one-month public / three-month private split.
      - source_id: source-godaddy-1st-writeup
        locator: Introduction section
        support_summary: The author states 3,135 counties and the August 2019 – December 2022 training history (41 months).
      - source_id: source-godaddy-official-data
        locator: Size section
        support_summary: The data page reports the full dataset as 11.39 MB of CSV.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Applies to the four re-inspected write-ups and official pages of 2026-12-07.
    limitations: No source measures compute; model simplicity does not establish a hardware budget; the M5 and ASHRAE comparison in the body is project-internal context, not a source-backed claim in this record.
  - id: lesson-01
    statement: >-
      The safest bounded takeaway is methodological — for noisy, non-stationary county panel data
      scored by a relative metric, the documented top solutions converged on simple
      trend/multiplier baselines plus explicit data-quality handling and leaderboard probing rather
      than complex models — but no report is a controlled ablation and no shared numeric validation
      exists, so this is a placement pattern, not a measured preference.
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - solution-godaddy-1st#model-choice-01
      - solution-godaddy-4th#cv-observation-01
      - solution-godaddy-3rd#approach-01
      - solution-godaddy-2nd#approach-01
    reproduction_ids: []
    conditions: Planning hypotheses from four historical reports; not measured results.
    limitations: Single-competition evidence; placements reflect the full systems including probing and data cleaning, not the model class alone.
  - id: experiment-01
    statement: >-
      A bounded first experiment is to establish a last-value × trend-constant baseline on frozen
      rolling origins scored per forecast month with SMAPE, then test one controlled change (for
      example census-adjusted density or neighbor smoothing) before adding a learned model; report
      each origin and month separately.
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - solution-godaddy-4th#trend-01
      - solution-godaddy-3rd#m5-multiplier-01
    reproduction_ids: []
    conditions: Proposed study design, not an experiment performed by any team; no runtime, hardware, or expected score is known.
    limitations: Does not imply the design reaches the winning scores or fits any hardware budget.
  - id: gaps-01
    statement: >-
      Remaining gaps — no author-reported numeric cross-validation values in any of the four
      write-ups; the three linked Kaggle notebooks rendered only as page shells, so no code was
      inspected and no reproduction was attempted; seven of the eleven curated write-up links on the
      discovery index (ranks 6, 10, 11, 32, 35, 44, 48) remain unverified leads; the leaderboard API
      was permission-denied, so leaderboard evidence comes from the rendered page; the rules page
      required a retry render; and the inspected sources do not enumerate the final rescored months.
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - solution-godaddy-1st#approach-01
      - solution-godaddy-2nd#approach-01
      - solution-godaddy-3rd#approach-01
      - solution-godaddy-4th#trend-01
    reproduction_ids: []
    conditions: Records what the 2026-12-07 inspection did not fill; applies to the current source set.
    limitations: Missing details do not imply the authors never published them elsewhere or that their systems were ineffective.
learning_card:
  outcome: >-
    Compare four documented top solutions for a county-level microbusiness-density forecasting
    panel — trend/multiplier constants, linear-regression projection, cleaned XGBoost, and a small
    GRU — and explain why leaderboard probing and data-quality handling shaped the final standings.
  prerequisites:
    - Understand time-series forecasting with a holdout horizon, a relative error metric like SMAPE, and panel data grouped by entity.
    - Complete a tabular regression baseline before comparing multi-step forecasting designs.
  actual_data_access:
    instructions: >-
      For actual-data work, obtain authorized train.csv, test.csv, revealed_test.csv, and
      census_starter.csv from the official data page; sign-in and rule acceptance may be required.
      Competition data is not bundled. No executed project is published here.
    url: https://www.kaggle.com/competitions/godaddy-microbusiness-density-forecasting/data
learning_goals:
  - Distinguish a static multi-month forecast from rolling-origin validation on a county panel.
  - Compare trend/multiplier baselines, linear-regression projection, cleaned boosting, and a small GRU as documented design poles.
  - Explain why a relative metric (SMAPE) makes small-county noise and data-quality events decisive.
  - Recognize leaderboard probing as competition-specific feedback that does not transfer to silent splits.
---

# GoDaddy - Microbusiness Density Forecasting

This Level 2 evidence map is for readers comparing documented approaches to a county-level panel forecasting task. Kaggle's GoDaddy competition asked for monthly microbusiness density forecasts across US counties, scored with SMAPE, and closed in mid-2023. [claim:task-01] [claim:metric-01] [claim:closed-01]

## At a glance

The four linked reports describe different design poles: linear-regression projection from an overfit public-LB baseline (first), data-cleaned XGBoost with outlier reversion (second), a GRU month-ratio multiplier model with probing post-processing (third), and handcrafted trend constants (fourth). [claim:approach-1st-01] [claim:approach-2nd-01] [claim:approach-3rd-01] [claim:approach-4th-01] Official final SMAPE scores are available for the top four rows, which is unusual compared with forecasting write-ups that publish no numbers. [claim:final-scores-01]

**Decision summary.** All four documented top solutions favor simple models and spend their effort on leaderboard probing, data-quality handling, and trend/multiplier structure rather than complex models; the first- and fourth-place authors explicitly report complex boosting or deep-learning alternatives underperforming or overfitting in cross-validation. [claim:convergence-01] The validation accounts are asymmetric — none publishes a numeric result, so no shared validation benchmark can be reconstructed from them. [claim:validation-01]

**Coverage:** Level 2 / Evidence map. The official overview, data page, rules, leaderboard, competition API, four independently authored top-place write-ups, the data-snafu discussion, the prize-submission post, and the curated discovery index are registered. Ranks 1–4 are matched to the official final leaderboard; no system has been reproduced, and the three linked Kaggle notebooks rendered only as page shells (no code inspection). This compares reported methods and validation limitations, not results from a shared benchmark. Both write-up families and the official pages were inspected on 2026-12-07 through a rendering proxy; the render-state details are recorded in the source records and below.

## Problem, data, and evaluation

The task was to forecast monthly microbusiness density for US counties. The first-place author describes the target as the density of GoDaddy-registered internet domains per adult population (a two-year-lagged census measure) across 3,135 counties, with training history from August 2019 through December 2022. [claim:task-01] Evaluation used SMAPE, minimized, with Kaggle defining SMAPE as 0 when actual and predicted values are both 0; winners were determined solely by private-leaderboard ranking. [claim:metric-01]

The Data tab lists five CSV files totalling 11.39 MB: train.csv (cfips, county/state, first_day_of_month, the density target, and raw active counts not provided for test), sample_submission.csv and test.csv (unchanging), revealed_test.csv (older test months, schema matching train.csv), and census_starter.csv (American Community Survey percentage columns with two-year lags). [claim:data-01] The files were not downloaded or analyzed for this evidence map.

Scoring was a static multi-month forecast: during the active phase only the most recent month scored the public leaderboard, older test months appeared in revealed_test.csv, the private leaderboard used approximately 88% of the test data, and submissions were rescored monthly without rerunning notebooks. [claim:split-01] The third-place author describes the public leaderboard as one future month and the private leaderboard as three future months (March–May 2023) with a two-month gap after the December 2022 training end; the first-place author describes 3-, 4-, and 5-month lookaheads for the same months. [claim:horizon-01]

**Data quality was a documented competition event.** December 2022 revealed-test numbers were disputed by the community: the first-place author's analysis against the public Venture Forward file reports dec/dec SMAPE of 0.639 versus 0.00 agreement for every other month, and a commenter reports 631 cfips with differing December active counts including 2–3x discrepancies; the first-place author reports the snafu impaired leaderboard overfitting (lead over the top 20 from about 0.2 to about 0.08), and the second-place author reports hosts acknowledged a January 2021 methodology change. No official resolution appears in the inspected thread. [claim:data-quality-01]

## Rules and participation

The rules capped teams at five, allowed five submissions per day and up to two final submissions for judging, limited Competition Data to non-commercial use and academic research, required external data to be publicly available, equally accessible, and free, permitted automated machine-learning tools subject to license obligations, and set a non-exclusive winner license. [claim:rules-01] The competition offered $60,000 across six prize tiers. [claim:prizes-01] Participation closed at 14,495 entrants, 3,834 participants, 3,547 teams, and 6,088 submissions. [claim:participation-01] These are historical contest terms, not current legal advice.

## Approaches

kaggleqrdl (first place) overfit the January public leaderboard for a baseline, then used three sklearn LinearRegression feature sets to project 2–4 month-ahead density into March–May 2023, with features selected by cross-validation on the last possible window and early stopping on greedy selection; the author reports LR beat the many alternatives tried (arima, xgboost, catboost, lgbm, pytorch/DL, grid search, optuna) and that rounding based on active/population was a must while clipping did not help. [claim:approach-1st-01]

Daniel Phalen (second place) framed the competition as a data-quality problem under the relative SMAPE metric and combined public-LB probing of about 100 CFIPS, reversion of outlier counties, continuous-contract-style smoothing of active-count jumps (reported as the best CV among those tried), and an XGBoost model trained recursively on 1-month-ahead change with prior-year census features; a ~5,000 population cut and integer rounding helped. [claim:approach-2nd-01]

Chris Deotte (third place) predicted month-over-month multipliers with a TensorFlow GRU (3 × 8-unit layers, Dense(5, linear), Adam 1e-4, MSE) on census-adjusted county series — 18 series per county, 56,000 total, top-90% largest counties only, GroupKFold keeping county series together — inferring recursively from the December 2022 last value and post-processing the first ratio with LB probing (1.0045); his write-up states the pre-post-processing placement inconsistently (15th in one passage, 12th in another). [claim:approach-3rd-01]

Vitaly Kudelya (fourth place) estimated next-month trend as weighted combinations of clipped multiplication constants (1–1.006; 1.012 two months forward) at 21 active-quantile groups, state, and county levels, used the best public submission as a starting point, submitted a positive/negative pair, applied a May seasonality adjustment, and handled small counties by size; his CV found complicated gradient boosting not significantly better than simple approaches. [claim:approach-4th-01] His write-up is a strategy post from the final-submission deadline (2023-03-14), not a retrospective, and links no code.

The official final standings list SMAPE scores of 3.7877 (rank 1), 3.8307 (rank 2), 3.8405 (rank 3), and 3.8662 (rank 4), each row linking to the corresponding write-up. [claim:final-scores-01]

**Evidence labels.** Source-reported means the statement is attributed to an inspected author or official source; editorial-inference means this guide's synthesis; reproduced means this project executed the claim. No GoDaddy claim in this guide is reproduced — no code was inspected and no run was made.

## Validation strategy

The four validation accounts are asymmetric and none publishes numeric results. [claim:validation-01] The third-place author documents a GroupKFold protocol over county series (13 training months predicting 5 monthly ratios) used for hyperparameter optimization. The first-place author documents last-window cross-validation (2, 3, and 4 months ahead respectively, without overlap) for feature selection and many-window falsification during greedy selection, noting high error standard deviation even where the mean was superior. The second-place author describes a CV environment with future-peeking prevention and recommends walk-forward CV with all data cleaning inside the model, but documents no windows; the comment thread adds that some public notebooks smoothed before cross-validation and that a GRU notebook's reported CV SMAPE of about 1 was a look-ahead artifact, not representative of leaderboard scores. The fourth-place author reports CV conclusions (boosting not significantly better than simple approaches) without documenting the split.

Because no account shares a numeric result, the reports cannot be compared on validation; a later comparison would need identical forecast origins, the same SMAPE implementation, and a documented fold protocol before any CV value could be reused.

The [metric difference anchoring practice](/practices/metric-difference-anchoring/) turns these cautions into a procedure: record what SMAPE rewards before comparing any scores, anchor every difference to reference points computed on the same frozen folds, and keep each anchor inside one split — the one-month public and three-month private horizons documented above make split-crossing anchors meaningless here.

## Top-solution comparison

Compare the documented architecture and validation choices below; scores come from the official final standings, not from the write-ups.

| Dimension | [First place](#solution-solution-godaddy-1st-title) kaggleqrdl | [Second place](#solution-solution-godaddy-2nd-title) Daniel Phalen | [Third place](#solution-solution-godaddy-3rd-title) Chris Deotte | [Fourth place](#solution-solution-godaddy-4th-title) Vitaly Kudelya |
| --- | --- | --- | --- | --- |
| Model | 3 × sklearn LinearRegression (2/3/4-month lookaheads) | XGBoost, recursive 1-month-ahead training | TensorFlow GRU (3 × 8 units), month ratios | Handcrafted trend constants (no learned model documented) |
| Data handling | All history to the lag window; 3 problematic counties removed; 2021 break kept | Continuous-contract smoothing of active jumps; outlier reversion | Census adjustment to common 2021 population; top-90% counties; small-county last value | Size-based handling (active < 75 vs 75–150 vs larger) |
| Validation | Last-window CV + many-window falsification; no numbers | CV environment; walk-forward recommended; no numbers | GroupKFold by county; no numbers | CV conclusions without documented split |
| Public-LB probing | Yes — SMAPE root solving; impaired by snafu (~0.2 → ~0.08 lead) | Yes — ~100 CFIPS at 4-decimal sensitivity | Yes — 1.0045 January/December ratio | Indirect — best public submission as starting point |
| Final SMAPE (official) | 3.7877 | 3.8307 | 3.8405 | 3.8662 |
| Code | Kaggle notebook linked (not inspected — render gap) | Kaggle notebook linked (not inspected — render gap) | Kaggle notebook linked (not inspected — render gap) | None linked |
| Unsuccessful attempts | Arima time wasted; boosting/DL overfitting; per-county models wasted; clipping unhelpful | `scale` variable failed in CV; direct 3-month design superseded | None documented | None documented |
| Rank verification | Official final leaderboard row 1 | Official final leaderboard row 2 | Official final leaderboard row 3 | Official final leaderboard row 4 |

The approaches agree that the fixed multi-month task, the relative metric, and the noisy small-county data make data quality and trend structure the hard parts; they differ on the model axis (linear projection vs smoothed boosting vs a small GRU vs constants) and on how directly they exploit the public leaderboard. No simpler documented solution offers a verified better tradeoff — the fourth-place constant-based strategy is the simplest pole and reached 3.8662, but the sources do not isolate why. [claim:convergence-01]

## Decisive techniques and evidence

**Simple models over complex models (first and fourth place; documented, not isolated).** The first-place author reports trying practically every boosted, arima, and deep-learning alternative and finding linear regression more reliable in CV; the fourth-place author's CV found complicated gradient boosting not significantly better than simple approaches and sometimes worse than the Last Value baseline. Neither is a controlled ablation, and neither publishes numbers. [claim:convergence-01]

**Leaderboard probing (first, second, third place; documented, competition-specific).** All three authors exploit the 4-decimal public-LB feedback: the first with SMAPE root solving on volatile counties, the second with ~100 CFIPS probes, the third with the 1.0045 January/December ratio that moved the GRU solution to third place. The first-place author reports the dec22/jan23 data snafu severely impaired this technique. Probing depends on this competition's public split and revealed-test cycle. [claim:convergence-01] [claim:data-quality-01]

**Data-quality handling (second and third place; documented, not isolated).** The second-place author's continuous-contract smoothing (zeroing large active-count jumps) and outlier reversion target the documented methodology-change jumps; the third-place author's census adjustment to a common 2021 population removes population-lag drift. The snafu thread documents the December 2022 revealed-test dispute. [claim:approach-2nd-01] [claim:approach-3rd-01] [claim:data-quality-01]

**Trend/multiplier structure (all four; present, not isolated).** Every documented top solution projects a trend or multiplier rather than raw levels: linear projection of lookaheads (first), smoothed continuous change (second), month ratios (third), clipped trend constants (fourth). The third-place author credits M5 for the multiplier insight. Whether the structure or the surrounding handling drove the placements is not measured anywhere in the sources. [claim:convergence-01]

**Also present but unevaluated in isolation:** the GRU's GroupKFold protocol, the population cut (~5,000), integer rounding, the May seasonality adjustment, and the positive/negative submission pair. The sources do not measure their individual contributions.

## Bounded lesson

The safest takeaway is methodological: for noisy, non-stationary county panel data scored by a relative metric, the documented top solutions converged on simple trend/multiplier baselines plus explicit data-quality handling and leaderboard probing rather than complex models. The first-place author's process of elimination and the fourth-place author's CV observation support this, but no report is a controlled ablation and no shared numeric validation exists, so this is a placement pattern, not a measured preference. [claim:lesson-01]

## Suggested first experiment

On data the reader is authorized to use, establish a last-value × trend-constant baseline on frozen rolling origins, scored per forecast month with SMAPE. Then test one controlled change — for example census-adjusted density or neighbor smoothing — before adding a learned model. Report each origin and month separately; do not infer compute requirements or expected gains from these write-ups, none of which publishes numeric validation. [claim:experiment-01]

## Gaps

The inspected sources do not provide numeric cross-validation values for any solution, complete hardware/runtime profiles, or reproducible pinned code-and-data receipts. [claim:gaps-01] The three linked Kaggle notebooks rendered only as page shells, so no code was inspected and no reproduction was attempted; seven of the eleven curated write-up links on the discovery index (ranks 6, 10, 11, 32, 35, 44, 48) remain unverified leads; the leaderboard API was permission-denied (the rendered leaderboard page is the evidence instead); the rules page required a retry render; and the inspected sources do not enumerate the final rescored months (the API's totalSolutionRows of 25,080 has no stated month mapping). [claim:gaps-01]

## Unsuccessful approaches

The attempts below were reported as unsuccessful in the reviewed sources; none of them is a controlled ablation.

The first-place author reports spending substantial time on various arima libraries ("wasted I feel"), trying xgboost, catboost, lgbm, pytorch/DL, hierarchical models, grid search and optuna with exciting CV results that were likely overfitting, and early per-county modeling work that was abandoned as wasteful; additional datasets (including Google keyword trends) produced only sparks of good CV that felt like overfitting, clipping did not help, and zone/whois files were unavailable without open publication. [View the first-place solution record](#solution-solution-godaddy-1st-title)

The second-place author reports the `scale` variable working on the public leaderboard but failing badly in CV, and that direct 3-month-ahead forecasting was superseded by recursive 1-month-ahead training as less biased. [View the second-place solution record](#solution-solution-godaddy-2nd-title)

The third- and fourth-place write-ups document no unsuccessful attempts; their accounts describe progression and design choices rather than failed experiments. This does not mean no experiments failed.

## Compute and reproduction

No write-up reports a hardware or runtime profile; all four solution records keep their full-pipeline resource entries unknown. The documented models are small — linear regression, an 8-unit GRU, handcrafted constants — and the full dataset is 11.39 MB of CSV, consistent with modest compute, but no source measures it. [claim:differentiation-01] The first-place author reports running thousands of experiments during feature selection without quantifying hardware.

Code availability is limited by a render gap: all three linked Kaggle notebooks (first, second, third place) rendered only as page shells, so their source was not inspected; the first-place prize-submission post additionally names voly_analysis.py and smape_root_solving.py inside the submitted model file, which was not downloaded. The fourth-place write-up links no code. No reproduction was attempted, and no reproduction receipt exists for any solution.

## Transferable lessons and limits

**What could transfer.** For a new noisy county/entity panel with a relative metric and a fixed evaluation window, two documented hypotheses carry over: (a) trend/multiplier baselines with size-based handling of small entities can be competitive before investing in learned models — the fourth-place constants strategy reached 3.8662 and the third-place author credits M5 with the multiplier insight; and (b) explicit data-quality handling (smoothing jumps, adjusting population lags, reverting outliers) can matter as much as the model — the second-place author frames the whole competition as a data-cleaning problem. [claim:convergence-01] [claim:differentiation-01]

**When it does not transfer.** Leaderboard probing depends on this competition's 4-decimal public-LB feedback and revealed-test cycle; it does not transfer to competitions without a probing-able public split. The small-county handling assumes near-constant density for the smallest entities on this dataset. The trend constants, clipped ranges, and the 1.0045 ratio are dataset-specific fitted values. Single-competition evidence with no shared split cannot establish causal gains for any transferred idea. [claim:lesson-01]

**A disconfirming experiment.** Run the trend-constant baseline and one learned alternative (for example the GRU multiplier design) on one frozen rolling-origin fold set with identical features and budget; if neither beats the baseline by a consistent margin across months, the "simple models win" pattern does not transfer to that problem. This experiment is proposed, not measured.

**Differentiation from M5 and ASHRAE.** This project's published [M5 Forecasting – Accuracy guide](/competitions/m5-forecasting-accuracy/) documents a hierarchical retail-sales task scored by the hierarchy-weighted WRMSSE with 28-day rolling horizons and 30,000+ bottom-level series; GoDaddy is the opposite pole — a single-level county panel (3,135 counties × 41 months) with a static three-month-ahead horizon, no hierarchy, and the relative SMAPE metric whose per-county sensitivity makes small counties and data-quality events decisive. This project's published [ASHRAE – Great Energy Predictor III guide](/competitions/ashrae-energy-prediction/) documents building-energy regression scored by RMSLE with the leak-handling and post-processing divergence lesson; GoDaddy shares the RMSLE regression family but differs in panel structure, horizon, and metric sensitivity. The M5 connection that is source-backed here is the third-place author's credited multiplier insight, drawn from M5 practice — a documented cross-competition transfer, not an equivalence. [claim:differentiation-01]

**Canonical practices.** The published [metric difference anchoring practice](/practices/metric-difference-anchoring/) is linked to this guide (`practice_ids` includes `practice-metric-difference-anchoring`); its metric-shape reading and split-local anchors apply directly to the SMAPE definition, the dec/dec data dispute, and the one-month public versus three-month private horizons documented above. The practice's noise-anchor procedure remains grounded in its Porto Seguro case (single-case evidence scope), so the validation and probing lessons above remain single-competition observations.

## Sources, gaps, and corrections

The task, metric, data files, scoring windows, rules, prizes, participation, and final standings are linked to Kaggle's official pages and competition API. The model descriptions, validation accounts, unsuccessful attempts, and the data-quality event are from independent participant write-ups and the community snafu thread. Ranks 1–4 are matched to the official final leaderboard; no score, hardware capacity, or reproduction claim is inferred from rankings. [claim:task-01] [claim:metric-01] [claim:data-01] [claim:split-01] [claim:horizon-01] [claim:rules-01] [claim:prizes-01] [claim:participation-01] [claim:final-scores-01] [claim:data-quality-01]

Readable links: official overview <https://www.kaggle.com/competitions/godaddy-microbusiness-density-forecasting/overview>, data page <https://www.kaggle.com/competitions/godaddy-microbusiness-density-forecasting/data>, rules <https://www.kaggle.com/competitions/godaddy-microbusiness-density-forecasting/rules>, leaderboard <https://www.kaggle.com/competitions/godaddy-microbusiness-density-forecasting/leaderboard>, competition API <https://www.kaggle.com/api/i/competitions.CompetitionService/GetCompetition?competitionName=godaddy-microbusiness-density-forecasting>, first-place write-up <https://www.kaggle.com/competitions/godaddy-microbusiness-density-forecasting/discussion/395131>, first-place code notebook <https://www.kaggle.com/code/kaggleqrdl/first-place-code>, prize-submission post <https://www.kaggle.com/competitions/godaddy-microbusiness-density-forecasting/discussion/425000>, snafu thread <https://www.kaggle.com/competitions/godaddy-microbusiness-density-forecasting/discussion/413974>, second-place write-up <https://www.kaggle.com/competitions/godaddy-microbusiness-density-forecasting/discussion/395264>, second-place code notebook <https://www.kaggle.com/code/danielphalen/godaddy-microbusiness-final>, third-place write-up <https://www.kaggle.com/competitions/godaddy-microbusiness-density-forecasting/discussion/418287>, third-place code notebook <https://www.kaggle.com/code/cdeotte/gru-model-3rd-place-gold>, fourth-place write-up <https://www.kaggle.com/competitions/godaddy-microbusiness-density-forecasting/discussion/394821>, and the curated discovery index <https://kaggle.farid.one/> (raw <https://raw.githubusercontent.com/faridrashidi/kaggle-solutions/main/data/competitions.yml>).

**Render-state note (2026-12-07).** Kaggle pages were inspected through the r.jina.ai rendering proxy with ~12s pacing: overview 8,667 bytes (full), data 7,953 bytes (full), rules 2,622-byte shell on first attempt then 38,379 bytes on retry (full), leaderboard 14,087 bytes (full final standings), first-place discussion 33,754 bytes (full; the batch-5 audit lead anticipated ~14.4 KB), second place 14,581 bytes (full), third place 18,634 bytes (full), fourth place 6,504 bytes (full), snafu thread 27,073 bytes (full), prize-submission post 7,254 bytes (full). The three code notebooks rendered shell-only (4,214 / 7,432 / 6,252 bytes — title, author, published time only; no source cells), which is recorded as a render gap, not a resolved access. The leaderboard API returned HTTP 403 (permission `competitions.get` denied) with both unauthenticated and token-authorized attempts. The farid competitions.yml index was fetched directly (959,290 bytes, file commit 02be839f, 2026-12-06). Reviewer: review-godaddy-213 subagent qwen4-35b-a3b; review date: 2026-12-07 (both recorded in the frontmatter). No material correction is recorded.

## Unresolved questions

- Which months did the final rescored leaderboard cover? The API's totalSolutionRows (25,080) and the 3,135-county panel suggest a multi-month row set, but the inspected sources do not enumerate it.
- Can the three Kaggle notebooks be inspected (code execution or an alternative fetch) to confirm the described pipelines?
- Was the December 2022 revealed-test dispute officially resolved, and did any rescored leaderboard reflect corrected values?
- What public-LB scores existed during the active phase (the probing targets), and how did the dec22/jan23 snafu change them over time?
- Do the seven unverified discovery-index write-ups (ranks 6, 10, 11, 32, 35, 44, 48) add distinct approaches worth recording?
