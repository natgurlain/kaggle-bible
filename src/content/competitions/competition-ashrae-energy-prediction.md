---
# Competition guide — see templates/competition.md and docs/content-model.md.
# DRAFT: authored by the author-ashrae-batch5 subagent on 2026-12-07 from live
# source inspection (GitHub issue #199, batch-5 kickoff, pick 3). Status stays
# draft until the lead's mechanical post-APPROVE flip (status/editorial_status
# -> published, reviewer fields filled, solutions -> published) per
# docs/editorial-workflow.md; validateLevel2Readiness runs whenever status !=
# draft and requires a named independent reviewer, so an "in-review" record with
# null receipts would fail the content gates. No overlay row, guide-card count,
# or inventory level/label/status is changed by this draft.
schema_version: 1
id: competition-ashrae-energy-prediction
slug: ashrae-energy-prediction
status: published
title: "ASHRAE - Great Energy Predictor III: building-energy meter regression where cleaning, post-processing, and leak-era validation decided the podium"
summary: >-
  An evidence map of the ASHRAE Great Energy Predictor III competition (2019):
  predict hourly meter readings for electricity, chilled water, steam and hot
  water across 1,448 buildings under RMSLE. The three reviewed top-three
  write-ups converged on gradient-boosting ensembles over heavily cleaned data,
  but they separated on how cleaning was done (first place: anomaly classes
  validated across buildings at a site; second place: manual inspection of all
  1,449 buildings; third place: a simultaneous-zero elimination rule), whether
  post-processing corrected the mean shifted by cleaning (second place: 0.8-0.85
  factor; third place: cleaning credited for most of the performance), and how
  the competition's leaked public meter data was used for validation and
  ensembling. The organizers' paper records that one previously non-public site
  was removed from the private test set to prevent leakage impact. Verified final
  private scores are tight (1.231/1.232/1.234 for ranks 1-3) while public ranks
  diverged sharply (private top three held public ranks 14, 12 and 48), so
  public-LB position was a weak signal of final standing.
learning_card:
  outcome: "Explain how the ASHRAE top teams converged on gradient-boosting ensembles over manually cleaned meter data while separating on cleaning method, post-processing, and leak-era validation — and why public-leaderboard rank diverged from the verified final private standings."
  prerequisites:
    - "Understand regression with a logarithmic error metric, time-ordered tabular data, cross-validation on monthly windows, and ensembling; complete a tabular regression baseline first."
  actual_data_access:
    instructions: "For actual-data work, obtain authorized train.csv, building metadata and weather files from the official data page after accepting the competition rules; sign-in and rule acceptance are required and the files are gated behind them. Competition data is not bundled. No executed project is published here."
    url: https://www.kaggle.com/competitions/ashrae-energy-prediction/data
learning_goals:
  - "Treat anomaly/noise removal as a first-class modeling step and validate cleaning decisions across entities before trusting them."
  - "Distinguish public-split progress from private-split standing when the public split is corrupted by external data."
  - "Compare cleaning-first versus features-first pipelines on the same validation before adding ensemble complexity."
  - "Understand how post-processing can correct a mean shift introduced by training-data cleaning, and when it backfires."
reviewed_by: review-ashrae-207 subagent qwen4-35b-a3b
reviewed_at: '2026-12-07'
meta_kaggle_id: "9994"
kaggle_bible_completeness_level: 2
kaggle_bible_completeness_label: evidence-map
editorial_status: published
kaggle_slug: ashrae-energy-prediction
competition_url: "https://www.kaggle.com/competitions/ashrae-energy-prediction"
end_date: "2019-12-19"
coverage: reviewed
modalities:
  - tabular
tasks:
  - regression
dataset_characteristics:
  - temporal
  - grouped-entities
  - external-data
metrics:
  - id: rmsle
    name: Root Mean Squared Logarithmic Error
    direction: minimize
    aggregation: >-
      Per the official Evaluation section, the RMSLE is the square root of the
      mean of (log(p_i + 1) - log(a_i + 1))^2 over scored observations with
      natural log; the official note adds that not all rows will necessarily be
      scored. Scores were truncated to three decimals in leaderboard display.
    source_id: source-ashrae-official-overview
solution_ids:
  - solution-ashrae-1st
  - solution-ashrae-2nd
  - solution-ashrae-3rd
practice_ids:
  - practice-oof-ensembling
source_ids:
  - source-ashrae-official-overview
  - source-ashrae-official-data
  - source-ashrae-official-rules
  - source-ashrae-official-leaderboard
  - source-ashrae-organizers-paper
  - source-ashrae-1st-writeup
  - source-ashrae-1st-ensemble-kernel
  - source-ashrae-2nd-writeup
  - source-ashrae-2nd-postproc-thread
  - source-ashrae-3rd-writeup
  - source-ashrae-3rd-code
  - source-ashrae-discovery-index
claims:
  - id: task-01
    statement: >-
      ASHRAE - Great Energy Predictor III asked participants to predict hourly
      meter readings (meter_reading) for four energy types — electricity, chilled
      water, steam and hot water — across buildings at multiple sites, as
      counterfactual models supporting pay-for-performance energy-efficiency
      finance. The organizers' paper states the training set held over 20 million
      points from 2,380 energy meters collected for 1,448 buildings from 16
      sources over three years, with over 41 million private and public test
      points; the official overview describes data from over 1,000 buildings over
      a three-year timeframe.
    kind: source-reported
    evidence:
      - source_id: source-ashrae-official-overview
        locator: "Overview; Description"
        support_summary: "The overview frames the task as modeling metered building energy usage in chilled water, electric, hot water and steam areas from over 1,000 buildings over a three-year timeframe for pay-for-performance financing."
      - source_id: source-ashrae-official-data
        locator: "Dataset Description; train.csv"
        support_summary: "The Data tab describes counterfactual models across four energy types from historic usage rates and observed weather, with three years of hourly meter readings from over one thousand buildings at several sites."
      - source_id: source-ashrae-organizers-paper
        locator: "Abstract"
        support_summary: "The paper gives the precise scale: over 20 million training points, 2,380 energy meters, 1,448 buildings, 16 sources, and over 41 million test points."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Historical closed competition (2019); the paper's counts and the overview's rounded counts are recorded side by side."
    limitations: "The dataset files were not downloaded or analyzed for this evidence map; the overview's 'over 1,000 buildings' and the paper's 1,448 are consistent but not reconciled here."
  - id: closed-01
    statement: "The competition ran from October 15, 2019 and closed on December 19, 2019; the final leaderboard is verified and complete, and the private leaderboard is the ranking that determined winners."
    kind: source-reported
    evidence:
      - source_id: source-ashrae-official-overview
        locator: "Header (Start Oct 15, 2019 / Close Dec 19, 2019); Timeline"
        support_summary: "The overview lists the start and close dates and the Dec 12 merger/entry and Dec 19 final-submission deadlines at 11:59 PM UTC."
      - source_id: source-ashrae-official-leaderboard
        locator: "Page render completion notice; GetCompetition finalLeaderboardHasBeenVerified true"
        support_summary: "The rendered leaderboard states the competition has completed and the leaderboard reflects final standings; the API marks the final leaderboard verified."
      - source_id: source-ashrae-official-rules
        locator: "General Rules excerpt on leaderboard determination"
        support_summary: "The rules state potential winners are determined solely by the private leaderboard ranking."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official competition lifecycle of the closed 2019 event."
    limitations: "A completed historical leaderboard is not a future-time generalization test."
  - id: metric-01
    statement: "The evaluation metric is Root Mean Squared Logarithmic Error (RMSLE), minimized, computed as the square root of the mean squared difference of log(predicted+1) and log(actual+1) with natural log; the official Evaluation section notes not all rows will necessarily be scored."
    kind: source-reported
    evidence:
      - source_id: source-ashrae-official-overview
        locator: "Evaluation; Evaluation Metric"
        support_summary: "The overview prints the RMSLE formula, defines the terms, states lower is better via the minimize convention, and adds the note that not all rows will necessarily be scored."
      - source_id: source-ashrae-official-leaderboard
        locator: "GetCompetition evaluationAlgorithm (id 8, 'Root Mean Squared Logarithmic Error'); scoreTruncationNumDecimals 3"
        support_summary: "The API identifies the evaluation algorithm as RMSLE and truncates displayed scores to three decimals."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Historical metric definition; the 'not all rows scored' note means row counts for local metric recomputation are not fully specified on the page."
    limitations: "The overview does not state which rows are excluded from scoring; the Data tab separately notes test-set gaps are not revealed or scored."
  - id: data-01
    statement: "The Data tab lists six files totaling 2.61 GB (train.csv, building metadata, weather_train.csv, weather_test.csv, test.csv, sample_submission.csv); meter codes are 0 electricity, 1 chilled water, 2 steam, 3 hot water and not every building has all meter types; site 0 electric readings are in kBTU per a linked forum discussion; test.csv carries no features (row ordering only); gaps in meter readings exist in train and test and test gaps are not revealed or scored; file viewing is gated behind competition-rule acceptance."
    kind: source-reported
    evidence:
      - source_id: source-ashrae-official-data
        locator: "Dataset Description; file descriptions; Files summary; Data Explorer list; rule-acceptance gate"
        support_summary: "The Data tab lists the six files and 2.61 GB, the meter code mapping, the site-0 kBTU UPDATE note, the row-order-only test.csv, the gap note, and the rule-acceptance gate on the file viewer."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Inspected 2026-12-07 through a rendering proxy; the description section spells the building metadata file 'building_meta.csv' while the file list renders 'building_metadata.csv'."
    limitations: "No dataset files were downloaded or analyzed; per-file row counts beyond the paper's totals were not inspected."
  - id: rules-01
    statement: "The rules capped teams at five members, allowed two submissions per day and up to two final submissions for judging, set total prizes at $25,000 across five places ($10,000/$7,000/$5,000/$2,000/$1,000), required an open-source winner license, permitted automated machine-learning tools with AMLT teams ineligible for prizes, required external data to be available to all participants at no cost and posted to the official forum before the entry deadline, and barred private code/data sharing outside teams."
    kind: source-reported
    evidence:
      - source_id: source-ashrae-official-rules
        locator: "Team Limits; Submission Limits; Competition-Specific Terms; Winner License; AMLT sections; External Data; No private sharing outside teams"
        support_summary: "The rules page states each of these terms; the competition-specific terms list the $25,000 prize split and the open-source winner license."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Historical contest terms of the closed 2019 competition."
    limitations: "This summarizes selected terms, not the complete legal text; it is not legal advice."
  - id: leak-01
    statement: "Portions of the public test/validation data were openly available online without competitors being initially notified; competitors quickly found many such datasets and shared scraping methods and the data openly on the discussion boards; one site previously thought non-public was found to have an API contestants discovered, and that dataset was removed from the private test data set to prevent a leakage impact on the final private leaderboard score; the organizers state all discovered public datasets were shared openly and no contestant had an unfair advantage due to them."
    kind: source-reported
    evidence:
      - source_id: source-ashrae-organizers-paper
        locator: "Dataset/leak account; discussion section 7.4 context"
        support_summary: "The paper states competitors were not initially notified that portions of the public test data were openly available online, that the discovered public datasets were shared openly with no unfair advantage, and that one previously non-public site's dataset was removed from the private test set after contestants found its API."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Organizers' own account of the episode, published July 2020."
    limitations: "The paper does not enumerate which sites' data were leaked or quantify each team's use; participant write-ups carry their own leak-handling accounts (see approach claims)."
  - id: lb-split-01
    statement: "The public leaderboard was based on approximately 49% of the test data and the private leaderboard on approximately 51%, with the competition Data containing private and public test sets whose membership was not disclosed to participants."
    kind: source-reported
    evidence:
      - source_id: source-ashrae-official-leaderboard
        locator: "Page render ('private leaderboard is calculated with approximately 51% of the test data'); GetCompetition leaderboardPercentage 49"
        support_summary: "The rendered leaderboard page states the private share is approximately 51% and the API records leaderboardPercentage 49 for the public share."
      - source_id: source-ashrae-official-rules
        locator: "Competition Data definition"
        support_summary: "The rules state Competition Data contains private and public test sets and which data belongs to which set is not made available to participants."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Historical split proportions of the closed competition."
    limitations: "The 49%/51% figures describe the leaderboard split, not any solution's validation split."
  - id: lb-divergence-01
    statement: "Public and private standings diverged sharply: the public leaderboard's top team (Hiroyuki Namba, 0.931) was not in the private top five, and the private top-five teams (Isamu & Matt 1.231, cHa0s 1.232, eagle4 1.234, 不用leakage上分太难了 1.235, mma 1.237) held public ranks 14, 12, 48, 44 and 23 respectively; the fourth-place team name translates to 'it is too hard to climb the leaderboard without leakage'."
    kind: source-reported
    evidence:
      - source_id: source-ashrae-official-leaderboard
        locator: "GetLeaderboard public rows 1-10 and private rows 1-5 with public ranks for private-top teams"
        support_summary: "The API leaderboard shows public top score 0.931 for a team outside the private top five, private top scores 1.231-1.237, and public ranks 14/12/48/44/23 for the private top five; the fourth-place team name references leakage."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Final official standings accessed 2026-12-07; public and private scores are not comparable across splits."
    limitations: "The API snapshot does not by itself establish why the divergence occurred; the leak account (leak-01) and the paper's fourth-place note (weights determined using publicly available data) are the sourced explanations."
  - id: winners-01
    statement: "The organizers' paper Table 2 lists the five winners with final private scores 1.231 (Matthew Motoki and Isamu Yamashita), 1.232 (Rohan Rao, Anton Isakin, Yangguang Zang, Oleg Knaub), 1.234 (Xavier Capdepon), 1.235 (Jun Yang) and 1.237 (Tatsuya Sano, Minoru Tomioka, Yuta Kobayashi), with per-winner preprocessing, feature, modeling and post-processing summaries; these match the official private leaderboard rows for ranks 1-3 inspected here."
    kind: source-reported
    evidence:
      - source_id: source-ashrae-organizers-paper
        locator: "Table 2"
        support_summary: "The paper's winners table lists the five teams/individuals, their private scores and one-line strategy summaries."
      - source_id: source-ashrae-official-leaderboard
        locator: "GetLeaderboard private rows 1-3"
        support_summary: "The API private leaderboard independently confirms ranks 1-3 scores 1.231/1.232/1.234 and team compositions."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official final private standings; ranks 4-5 are covered only by the paper's table in this source set."
    limitations: "The paper's table summaries are high-level; detailed per-team behavior comes from the participant write-ups registered here (ranks 1-3 only)."
  - id: approach-1st-01
    statement: "First place (Isamu & Matt) cleaned meter-data anomalies with cross-building validation at each site, imputed missing temperature values, corrected a timezone offset, trained CatBoost/LightGBM/MLP models on different subsets (per meter, per site, per building+meter) under overlapping 6-month validation windows, and ensembled with log-space averaging and an Optuna-tuned generalized weighted mean while hedging with leak-free public kernels; the registered ensemble kernel corroborates the structure but its code cells were not rendered."
    kind: source-reported
    evidence:
      - source_id: source-ashrae-1st-writeup
        locator: "Preprocessing; Feature Engineering; Models; Ensembling; What Didn't Work"
        support_summary: "The write-up describes the cleaning, feature, model-subset, validation-window and ensembling design, including the leak-free kernel hedges and the cleaned-leak holdout for the second-stage model."
      - source_id: source-ashrae-1st-ensemble-kernel
        locator: "Kernel metadata and table of contents (rendered 2026-12-07)"
        support_summary: "The registered kernel shows Generalized mean, leak-validation sections and Optuna tuning sections, matching the write-up's described ensembling structure."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Author-reported account of the first-place team's combined solution."
    limitations: "No hardware, runtime, or numeric validation results are reported; the kernel render captured metadata only."
  - id: approach-2nd-01
    statement: "Second place (cHa0s) manually inspected and removed noise rows for all 1,449 buildings, kept features minimal (under 30 in the best single model, barely any lags), bagged XGBoost/LightGBM/CatBoost models at site+meter, building+meter, building-type+meter and whole-train levels, added a feed-forward network only for meter 0, tuned with 4-fold and 5-fold month CV plus leaked-data validation, and applied a mean-reducing post-processing factor (0.8-0.85 for most models) because the cleaning inflated the prediction mean; leaked data was used for validation and test insertion (sites 0, 1, 2, 4, 15) but not as extra training data."
    kind: source-reported
    evidence:
      - source_id: source-ashrae-2nd-writeup
        locator: "Short version; Long version (Pre-Processing; Feature Engineering; Modelling; Post-Processing; Ensembling; Leak; Code)"
        support_summary: "The write-up describes each of these design decisions, the 1.04-1.06 no-leak public range for single model types, and the conditional code offer."
      - source_id: source-ashrae-2nd-postproc-thread
        locator: "Post body; controlled illustrations on building 1000/meter 0"
        support_summary: "The companion thread explains the post-processing mechanism with synthetic experiments and reports the dropped Prophet/time-series exploration."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Author-reported account of the second-place team's solution."
    limitations: "No hardware or runtime figures are reported; code was offered conditionally and no repository appears in the reviewed sources."
  - id: approach-3rd-01
    statement: "Third place (eagle4) ran many experiments and attributed most of the performance to cleaning — a multi-hour script eliminating zero readings occurring in the same period at the same site across all meters, described as 'the trick that gave me an advantage' — trained Keras CNN/LightGBM/CatBoost models on diverse cleaned-data versions without beating the best leak-free public kernel, and submitted a LightGBM stacker over a small sample of leak-free experiment predictions trained on leaky rows, kept as the second final submission after its public-LB hit (about +0.025) was judged overfitting; a GitHub directory with the level-1/level-2 notebooks and a reproduction README is registered."
    kind: source-reported
    evidence:
      - source_id: source-ashrae-3rd-writeup
        locator: "Preprocessing; Models; Ensembling; Didn't work section; Update"
        support_summary: "The write-up describes the zero-elimination script, the model experiments, the leak-trained stacker decision, the abandoned approaches, and the GitHub link."
      - source_id: source-ashrae-3rd-code
        locator: "Directory listing and README at pinned revision 87960fd"
        support_summary: "The registered repository contains generate_datasets/generate_leak_data notebooks, six level-1 notebooks and a level-2 ensembling notebook matching the described pipeline, plus a README with reproduction hardware and timings."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Author-reported retrospective account posted April 2022 per the render header."
    limitations: "The write-up's '(6th on private LB)' remark about the pearson-selected average is ambiguous against the official final rank 3; the repository was inspected as documentation only."
  - id: lesson-01
    statement: "Across the reviewed sources, data cleaning and post-correction — not model sophistication — were the decisive differentiators: the organizers state pre/postprocessing steps are essential and cannot always be automated and single out the second-place team's manual visual cleaning; the first-place team's cleaning was the shared foundation of its multi-subset ensembles; the third-place author states most of the performance came from cleaning rather than feature engineering. None of the three reports an isolated ablation quantifying the cleaning gain, so the lesson is directional, not numeric."
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - solution-ashrae-1st#approach-01
      - solution-ashrae-2nd#approach-01
      - solution-ashrae-2nd#postproc-01
      - solution-ashrae-3rd#zero-removal-01
      - leak-01
    reproduction_ids: []
    conditions: "Applies to this competition's meter data, where low-value/zero anomalies and unit errors were documented by participants and the organizers."
    limitations: "No source isolates a cleaning gain with before/after numbers on a shared split; the third-place 'cleaning over features' statement is the author's qualitative judgment; the lesson does not establish that cleaning dominates on cleaner datasets."
  - id: lesson-02
    statement: "When the public split is corrupted by external leaked data, public-LB rank becomes a weak signal of final standing: the private top-five teams held public ranks from 12 to 48, the fourth-place team name references leakage, and the paper records the fourth-place team determining ensemble weights using publicly available data; each reviewed top team therefore leaned on alternative validation channels (month-window CV plus cleaned-leak holdouts, leaked-data validation, and a leak-trained stacker) rather than public-LB position alone."
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - lb-divergence-01
      - leak-01
      - solution-ashrae-1st#leak-handling-01
      - solution-ashrae-2nd#leak-usage-01
      - solution-ashrae-3rd#ensemble-01
    reproduction_ids: []
    conditions: "Describes validation behavior in this competition's specific leak episode; the divergence figures are official standings, and the teams' leak uses are author-reported."
    limitations: "The sources do not quantify how much each team's alternative validation contributed to its final rank; the organizers' account states no unfair advantage resulted, and this guide does not adjudicate fairness."
  - id: comparison-basis-01
    statement: "The three write-ups are structurally comparable — all are author accounts of verified top-three placements, all center on gradient-boosting ensembles over cleaned data, and all discuss leak handling — but not numerically comparable: the first-place report gives one isolated numeric effect (about 0.002 from square_feet-standardizing the target), the second-place report gives a 1.04-1.06 no-leak public range for single model types plus small synthetic post-processing illustrations, and the third-place report gives no numeric scores; no shared validation split or CV protocol exists across the three."
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - solution-ashrae-1st#squarefeet-target-01
      - solution-ashrae-2nd#single-model-range-01
      - solution-ashrae-2nd#postproc-01
      - solution-ashrae-3rd#models-01
    reproduction_ids: []
    conditions: "Applies to the three write-ups as re-inspected 2026-12-07."
    limitations: "The absence of shared numeric results is a property of the sources; it does not establish that the teams did not measure scores internally."
  - id: unsuccessful-01
    statement: "Documented unsuccessful attempts are: first place — same-meter building ensembling (no public-LB improvement) and prediction smoothing (helped initially, then hurt the public LB); second place — Prophet/time-series modeling dropped as far from boosting performance, seed-only bagging that did not help much, and a feed-forward network poor for meters other than 0 and for site-14; third place — pseudo labeling, a leak-using NN decoder-encoder, thermometer encoding on cloud coverage, categorical temperature features with target encoding, and an adapted time-series feature tool. None is a controlled ablation with numbers."
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - solution-ashrae-1st#unsuccessful-same-meter-01
      - solution-ashrae-1st#unsuccessful-smoothing-01
      - solution-ashrae-2nd#unsuccessful-prophet-01
      - solution-ashrae-2nd#site-meter-models-01
      - solution-ashrae-2nd#ffnn-01
      - solution-ashrae-3rd#unsuccessful-01
    reproduction_ids: []
    conditions: "Summarizes attempts documented in the re-inspected sources; conditions and limits are carried by the referenced claims."
    limitations: "Absence of documentation here does not mean these were the teams' only failures; no numeric results accompany any attempt."
  - id: gaps-01
    statement: "Known gaps recorded at inspection: the second-place team's code was offered conditionally and no repository was located in this audit; the first-place team reports no hardware, runtime, or validation numbers, and its ensemble kernel render captured metadata but not code cells; the third-place write-up's '(6th on private LB)' remark is unexplained against the official rank 3, and its repository was inspected as documentation only; ranks 4 and 5 are covered only by the paper's high-level table; seven of the ten curated solution links from the discovery index remain unreviewed leads; the Kaggle /writeups index was not inspected (per batch-5 audit guidance it renders a cookie-banner shell), so discovery went through the curated index and direct discussion-page verification."
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - solution-ashrae-2nd#code-status-01
      - solution-ashrae-1st#kernel-runtime-01
      - solution-ashrae-3rd#rank-01
    reproduction_ids: []
    conditions: "Gaps recorded as of the 2026-12-07 inspection; none were resolved during authoring."
    limitations: "Missing details here do not imply the authors never published them elsewhere or that their systems were ineffective."
  - id: experiment-01
    statement: "A bounded first experiment is to reproduce the cleaning-then-post-process pattern on authorized data at small scope: establish a gradient-boosting baseline on overlapping 6-month validation windows over the cleaned/unfiltered data, then apply one cleaning rule (e.g. simultaneous-zero or constant-streak removal) and one mean-correction post-processing factor, recording per-window RMSLE for each step. This tests the lesson-01 direction without importing any team's full pipeline."
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - lesson-01
      - solution-ashrae-1st#validation-01
      - solution-ashrae-2nd#postproc-01
    reproduction_ids: []
    conditions: "Proposed study design using only data the reader is authorized to use; no submission is implied."
    limitations: "No runtime, hardware, or expected score is known; the reviewed sources give no shared split on which such an experiment could be compared to the winners."
  - id: m5-differentiation-01
    statement: >-
      This evidence map is distinct from the M5 Forecasting - Accuracy guide in
      three ways. Task and unit: M5 forecasts 28-day daily unit sales for a
      hierarchical retail series set under WRMSSE, while ASHRAE regresses hourly
      meter readings for individual building meters under RMSLE with no forecast
      horizon and no hierarchy-weighted aggregation. Validation: M5's documented
      difficulty was rolling-origin windows and hierarchy consistency (the
      fourth-place report's expanding-window protocol and unstable scores),
      while ASHRAE's documented difficulty was an external-data leak episode that
      corrupted the public split and pushed teams to month-window CV, leak-based
      validation channels, and private-split trust. Divergence axis: M5's top
      solutions separated on hierarchy handling; ASHRAE's separated on cleaning
      method and post-processing. Both guides share the temporal/tabular setting
      and the gradient-boosting-ensemble outcome, so they are comparable as
      settings but not as scores.
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - metric-01
      - lb-divergence-01
      - task-01
      - closed-01
    reproduction_ids: []
    conditions: "Editorial comparison of this record against the published M5 Forecasting - Accuracy guide as of 2026-12-07; this record is a draft at Level 2 and the M5 record is published at Level 3. The M5 claims compared against are not rendered in this guide, so they are referenced in body prose only, not as claim refs."
    limitations: "The comparison is structural; no shared metric, split, or score exists between the two competitions."
---

# ASHRAE - Great Energy Predictor III

This Level 2 evidence map is for readers comparing documented approaches to building-energy meter regression under a leaked-data cloud. ASHRAE's 2019 competition asked for hourly meter readings across electricity, chilled water, steam and hot water meters in over 1,000 buildings and scored them with RMSLE; the competition closed in December 2019 with a verified final private leaderboard. [claim:task-01] [claim:closed-01]

## At a glance

The three reviewed top-three write-ups converged on gradient-boosting ensembles over heavily cleaned data, but separated on cleaning method, post-processing, and leak-era validation. [claim:approach-1st-01] [claim:approach-2nd-01] [claim:approach-3rd-01] Verified final private scores are tight (1.231 / 1.232 / 1.234 for ranks 1-3), while public ranks diverged sharply — the private top three held public ranks 14, 12 and 48 — so public-LB position was a weak signal of final standing. [claim:winners-01] [claim:lb-divergence-01]

**Decision summary.** The safest cross-source takeaway is directional, not numeric: cleaning the meter data and correcting its side effects (mean shift from removed noise) mattered more than model or feature sophistication, and when the public split is corrupted by external leaked data, validation design carries the model-selection burden. [claim:lesson-01] [claim:lesson-02] No shared validation split or numeric CV protocol exists across the three reports, so no score comparison between them is possible. [claim:comparison-basis-01]

**Coverage:** Level 2 / Evidence map. The official overview, Data tab, Rules page, final leaderboard (page render plus Kaggle API), the organizers' arXiv paper, and three independently authored top-three write-ups (plus the first-place ensemble kernel and the third-place reproduction repository) are registered and inspected. Rank values for ranks 1-3 are official-final-private; ranks 4-5 are covered only by the paper's table. Nothing here is reproduced. This compares reported methods and validation limitations, not results from a shared benchmark.

## Problem, data, and evaluation

The task was to predict `meter_reading` — hourly energy consumption in kWh or equivalent — for four meter types (electricity, chilled water, steam, hot water) across buildings at multiple sites, as counterfactual models for pay-for-performance energy-efficiency finance. [claim:task-01] The organizers' paper puts the training set at over 20 million points from 2,380 energy meters for 1,448 buildings from 16 sources over three years, with over 41 million private and public test points. [claim:task-01]

The Data tab lists six files totaling 2.61 GB: train.csv, building metadata, weather_train.csv, weather_test.csv, test.csv (row ordering only, no features) and sample_submission.csv. Meter codes are 0 electricity, 1 chilled water, 2 steam, 3 hot water; not every building has all meter types. Site 0 electric readings are in kBTU (a documented unit correction participants had to handle). Gaps in meter readings exist in both train and test, and test gaps are not revealed or scored. File viewing is gated behind competition-rule acceptance; the files were not downloaded for this map. [claim:data-01]

The metric is Root Mean Squared Logarithmic Error (minimize): the square root of the mean of (log(p+1) - log(a+1))^2 with natural log, and the official Evaluation section notes not all rows will necessarily be scored. Leaderboard display truncated scores to three decimals. [claim:metric-01] The public leaderboard used approximately 49% of the test data and the private leaderboard approximately 51%; winners were determined solely by the private leaderboard. [claim:lb-split-01] [claim:closed-01]

## Rules and participation

The historical rules capped teams at five, allowed two submissions per day with up to two final submissions for judging, and set $25,000 in total prizes across five places ($10,000 / $7,000 / $5,000 / $2,000 / $1,000). Winners licensed their submissions open-source. Automated machine-learning tools were permitted but AMLT teams were ineligible for prizes. External data had to be available to all participants at no cost and posted to the official forum before the entry deadline — the rules clause under which participants legitimately shared scraped public meter data. Private code/data sharing outside teams was barred. [claim:rules-01] These are historical contest terms, not current legal advice.

## The leak episode

The competition is remembered for its data-leak episode, and the organizers' paper is the primary account here. Portions of the public test/validation data were openly available online without competitors being initially notified; competitors quickly found many such datasets and shared scraping methods and the data openly on the discussion boards. One site previously thought non-public was found to have an API contestants discovered, and that dataset was removed from the private test data set to prevent a leakage impact on the final private leaderboard score. The organizers state all discovered public datasets were shared openly and no contestant had an unfair advantage due to them. [claim:leak-01]

The standings show the episode's practical effect: the public leaderboard's top team (Hiroyuki Namba, 0.931) was not in the private top five, and the private top-five teams held public ranks 14, 12, 48, 44 and 23. The fourth-place team name translates to "it is too hard to climb the leaderboard without leakage", and the paper records the fourth-place team determining ensemble weights using publicly available data. [claim:lb-divergence-01] [claim:winners-01] Each reviewed top team handled the leak differently: the first-place team used cleaned leak data only as a holdout for tuning its second-stage model and hedged with leak-free public kernels; the second-place team used leaked data for validation and test insertion (sites 0, 1, 2, 4, 15) but not as extra training data; the third-place team trained its level-2 stacker on leaky rows. [claim:approach-1st-01] [claim:approach-2nd-01] [claim:approach-3rd-01]

## Approaches

**First place — Isamu & Matt (Matt Motoki, Isamu Yamashita).** Cleaned meter-data anomalies in three classes (long constant-value streaks, large positive/negative spikes, visually identified anomalies), validating potential anomalies across multiple buildings at the same site; imputed missing temperature values with linear interpolation; corrected the train/test-versus-weather timezone offset; trained CatBoost, LightGBM and MLP models on different subsets (one model per meter, per site_id, per building_id+meter) using overlapping 6-month validation windows; ensembled with expm1(mean(log1p(x))) averaging and an Optuna-tuned generalized weighted mean; used cleaned leak data as a holdout for the second-stage model; hedged with leak-free public kernels; and submitted a plain average of the top-4 public-LB submissions. The write-up reports one isolated numeric effect: standardizing the target by square_feet (predicting log1p(meter_reading/square_feet)) added diversity and improved the score by about 0.002. [claim:approach-1st-01]

**Second place — cHa0s (Anton Isakin, Rohan Rao, Oleg Knaub, Yangguang Zang).** Manually inspected and removed low-value noise rows for all 1,449 buildings rather than using heuristics; deliberately kept features minimal (under 30 in the best single model, barely any lags) because a robust validation framework was hard to set up; bagged XGBoost, LightGBM and CatBoost models at site+meter, building+meter, building-type+meter and whole-train levels; added a feed-forward network only for meter 0 (poor for other meters and for site-14); tuned with 4-fold and 5-fold month CV plus leaked-data validation; and applied a mean-reducing post-processing factor of 0.8-0.85 for most models, because removing low-value training rows inflated the prediction mean. Single model types scored 1.04-1.06 on the public LB without leak (XGBoost best, LightGBM close, CatBoost acceptable); the solution was built heavily on oleg90777's base setup. Leaked data was used for validation and test insertion, restricted to sites 0, 1, 2, 4 and 15, and not as extra training data. Code was offered conditionally on ASHRAE/Kaggle confirmation; no repository appears in the reviewed sources. [claim:approach-2nd-01]

**Third place — eagle4 (chabir; Xavier Capdepon per the organizers' paper).** Ran many experiments and attributed most of the performance to cleaning: a multi-hour script eliminated zero readings occurring in the same period at the same site across all meters — "the trick that gave me an advantage" — and the author states "most of the performance was due to the cleaning more than my feature engineering". Models were Keras CNN (aerdem4 style), LightGBM and CatBoost on diverse cleaned-data versions; none beat the best leak-free public kernel; meter-level decision trees were better on local CV than one multimeter model. The final best submission combined a small sample of leak-free (~10) experiment predictions through a LightGBM stacker (with the original meter feature to reduce overfitting) trained on leaky rows; it was kept as the second final submission after its public-LB hit of about +0.025 was judged overfitting, and became the best on the final private LB. A GitHub directory with the notebooks and a reproduction README is registered. [claim:approach-3rd-01]

The organizers' paper summarizes the same winners at a high level: gradient boosting trees appeared in all winning solutions (LightGBM most common, with CatBoost, XGBoost and others), ensembles of models trained on subsets (building type, meter) dominated, and preprocessing emerged as the key differentiator. [claim:winners-01]

The [out-of-fold ensembling practice](/practices/ensemble-from-oof/) gives the procedure for deciding whether such blends earn their cost: align components to one fold assignment before fitting blend weights, and compare the combination with its best single component on the same folds. None of the three reports does either — the first place used cleaned leak data as a holdout for tuning its second-stage blend and varied validation schemes across model subsets for diversity, and no report isolates an ensemble gain on a shared split.

## Validation strategy

The three reports document different validation channels, and none publishes a numeric CV result.

First place used K-fold CV with consecutive months as validation sets, publishing code that generates twelve overlapping 6-month windows over the 12 training months, and tried different validation schemes for ensemble diversity; cleaned leak data served as a holdout for tuning the second-stage model. [claim:approach-1st-01]

Second place tuned with "a combination of 4-fold and 5-fold CV on month from training data as well as validation on leaked data", and validated the post-processing factor on leaked data and the public LB; the companion thread's synthetic illustrations (clean building: cv 0.15 / lb 0.11 with post-processing worsening LB; synthetic outlier: lb 1.255 improved to 1.23 at factor 0.94; outlier removed from train: lb 1.19 improved to 1.14 at factor 0.92) show the mechanism rather than the final pipeline's measured effect. [claim:approach-2nd-01]

Third place reports "diverse experiments with different CV schemes" but no single protocol; attempts to correlate CV with the public LB did not hold, and leak rows trained the level-2 ensembling model. The write-up's rationale — that the first ~11% of test rows (public LB) predict better than the last ~11% (private LB) — is the author's hypothesis about the split's temporal structure, not a measured analysis. [claim:approach-3rd-01]

Because the public split was corrupted by leaked external data (leak-01), public-LB rank diverged strongly from the private standings (lb-divergence-01), and no shared split exists across the three reports, no numeric head-to-head comparison is supported. [claim:lesson-02] [claim:comparison-basis-01]

## Top-solution comparison

Compare the documented architecture and validation choices below. Ranks 1-3 are official-final-private; no shared numeric validation results exist.

| Dimension | [First place](#solution-solution-ashrae-1st-title) Isamu & Matt (official rank 1, 1.231) | [Second place](#solution-solution-ashrae-2nd-title) cHa0s (official rank 2, 1.232) | [Third place](#solution-solution-ashrae-3rd-title) eagle4 (official rank 3, 1.234) |
| --- | --- | --- | --- |
| Cleaning | Anomaly classes validated across buildings at a site | Manual visual removal for all 1,449 buildings | Simultaneous-zero elimination (same site/period, across meters) |
| Features | Selected + brute-force sets; ~28 features per the paper | Under 30 in the best single model; no lags | Count/lag features; solar-radiation feature for meter 1 |
| Models | CatBoost, LightGBM, MLP on meter/site/(building,meter) subsets | XGB/LGBM/CB bags at site/building/building-type+meter levels; FFNN meter 0 only | Keras CNN, LightGBM, CatBoost on diverse cleaned versions |
| Validation | Overlapping 6-month CV windows; cleaned-leak holdout for stage 2 | 4/5-fold month CV + leaked-data validation | Diverse CV schemes (no protocol); leak-trained stacker |
| Post-processing | None documented (smoothing abandoned) | Mean-reduction factor 0.8-0.85 | Cleaning credited; leak-trained stacker as final correction |
| Leak use | Cleaned-leak holdout; leak-free kernel hedges | Validation + test insertion (sites 0,1,2,4,15); not extra training data | Stacker trained on leaky rows; kept despite +0.025 public hit |
| Compute | Not reported (ensemble kernel run 8m46s only) | Not reported | README: AWS m5a.8xlarge / p3.2xlarge; cleaning 4-4.5 h; per-model timings |
| Code | Ensemble kernel (metadata inspected; cells not rendered) | Conditional offer; no repository located | GitHub directory (documentation inspected, not executed) |
| Rank verification | Official final private (API + page render) | Official final private (API + page render) | Official final private (API + page render; paper Table 2 agrees) |

The approaches agree that cleaned data plus boosting ensembles won, and that the public split could not be trusted as a selection signal. They differ on cleaning method (rule-based cross-building validation vs manual per-building inspection vs a simultaneous-zero rule), on whether post-processing corrected the cleaning's mean shift (second place yes, first and third no documented factor), and on how far to lean on leaked data (holdout-only vs validation/insertion vs stacker training). No simpler documented solution offers a verified better tradeoff: the third-place pipeline is the least sophisticated by the author's own account, yet it placed third on cleaning-first design. [claim:comparison-basis-01]

**Evidence labels.** Source-reported means the statement is attributed to an inspected author, official page, API response, or the organizers' paper; reproduced means this project executed the claim; editorial-inference means this guide's synthesis. No ASHRAE claim in this guide is reproduced.

## Decisive techniques and evidence

**Cleaning is the shared foundation (all three; documented, not isolated).** Every reviewed top team removed anomalous low/zero values before modeling, and the organizers' lessons section states pre/postprocessing steps are essential and cannot always be automated, singling out the second-place manual cleaning as informative for Grandmaster/Master experts. No source isolates a cleaning gain with before/after numbers on a shared split. [claim:lesson-01]

**Mean-correcting post-processing (second place; present, mechanism illustrated).** The second-place team's factor (0.8-0.85) corrected the prediction-mean inflation caused by their noise removal; the companion thread shows post-processing worsening LB on a clean building and improving it on outlier-contaminated ones. This is a documented mechanism with synthetic illustrations, not a measured final-pipeline ablation. [claim:approach-2nd-01]

**Leak-era validation channels (all three; documented, conditions vary).** Cleaned-leak holdout (first), leaked-data validation plus test insertion (second), leak-trained stacker (third) — each team substituted alternative validation for public-LB position. The tradeoffs are author-reported and unquantified. [claim:lesson-02]

**Also present but unevaluated in isolation:** the square_feet-standardized target (first place; about 0.002 author-reported, isolation not stated), the Bayesian target encoder (first place), the solar-radiation feature for meter 1 (third place), the site+meter per-site fitting rationale (second place), and the FFNN meter-0 restriction (second place). The sources do not measure their individual contributions.

## Bounded lesson

The safest takeaway is directional: on noisy meter data with entity-level grouping, invest in cleaning validation (cross-entity checks) and in correcting the side effects of cleaning (mean shift), and treat public-split rank as suspect when external data can corrupt it. The historical reports motivate that test but do not show which cleaning rule or post-processing factor wins on the same folds or under the same budget. [claim:lesson-01] [claim:lesson-02]

## Suggested first experiment

On data the reader is authorized to use, establish a gradient-boosting baseline on overlapping 6-month validation windows over the unfiltered data, then apply one cleaning rule (e.g. simultaneous-zero or constant-streak removal) and one mean-correction post-processing factor, recording per-window RMSLE for each step. This tests the lesson-01 direction without importing any team's full pipeline; no runtime, hardware, or expected score is known, and no reviewed source provides a shared split for comparison with the winners. [claim:experiment-01]

## Gaps

The inspected sources do not provide comparable numeric validation scores, complete training-pipeline hardware/runtime for the first- and second-place teams, or a reproduced receipt. [claim:gaps-01] The second-place code was conditional and not located; the first-place ensemble kernel render captured metadata but not code cells; the third-place repository was inspected as documentation only; the third-place write-up's "(6th on private LB)" remark is unexplained against the official rank 3; ranks 4-5 are covered only by the paper's table; and seven of the ten curated solution links remain unreviewed leads. [claim:gaps-01]

## Unsuccessful approaches

Documented attempts that did not work, as reported by the sources; none is a controlled ablation with numbers. [claim:unsuccessful-01]

First place: ensembling predictions of buildings sharing meter readings (buildings 1225/1226, meter 0) did not improve the public LB and was left unexplored; prediction smoothing helped initially but started hurting the public LB once ensemble predictions were already smooth. Second place: Prophet/time-series modeling was dropped completely as far from boosting performance ("didn't add any value whatsoever"), seed-only bagging did not help much, and the feed-forward network was poor for meters other than 0 and for site-14. Third place: pseudo labeling, a leak-using NN decoder-encoder, thermometer encoding on cloud coverage, categorical temperature features with target encoding, and an adapted time-series feature tool gave no significant improvement.

## Compute and reproduction

Compute states are asymmetric and mostly unknown. The first-place report gives no hardware or runtime for the training pipeline; the only scoped figure is the ensemble kernel's 8m46s run, which covers ensembling/submission only. The second-place report gives no compute figures. The third-place reproduction README documents AWS m5a.8xlarge (32 vCPU, printed as "128MB" — read as a typo, not corrected) for the notebooks and p3.2xlarge for CatBoost, with clean-data generation taking 4-4.5 hours (a single groupby 3.5 hours) and per-model training timings (LightGBM 30 min-1 h, Dense NN 1 h, CNN 2.5 h+, CatBoost 1.5 h); these are per-component documentation figures, not a total wall-clock measurement, and no GPU model is named. No source reports total experimentation cost for any team. [claim:approach-1st-01] [claim:approach-2nd-01] [claim:approach-3rd-01]

Code availability: the first-place ensemble kernel is registered (Apache 2.0 license block; collaborators Matt Motoki owner and Isamu viewer; code cells not rendered), the second-place code offer was conditional with no repository located, and the third-place GitHub directory is registered at revision 87960fd with a matching notebook layout and reproduction README, inspected as documentation only. No reproduction was executed for any solution; no reproduction receipt exists. [claim:gaps-01]

## Transferable lessons and limits

**What could transfer.** For a new grouped-entity regression problem with noisy measurements: (a) validate cleaning rules across entities before trusting them (first place's cross-building checks; second place's manual inspection; the organizers' "cannot always be automated" lesson); (b) when cleaning removes low-value rows, expect a prediction-mean shift and test a mean-correction factor, but verify it on a contaminated validation case first (second place's synthetic-outlier illustration); and (c) when the public evaluation split can be corrupted by external data, build validation channels that do not depend on it and treat public rank as weak evidence (all three teams; the 12-to-48 public-rank spread of the private top five). [claim:lesson-01] [claim:lesson-02]

**When it does not transfer.** These lessons presuppose noisy meter-style data with zero/constant anomalies, entity grouping that permits cross-entity cleaning validation, and an external-data corruption episode. They do not transfer to clean datasets, to settings without entity structure, or to competitions without a public-split integrity problem. The specific factors (0.8-0.85, the simultaneous-zero rule, the square_feet standardization) are dataset- and team-specific constants, not measured general gains. [claim:lesson-01] [claim:lesson-02]

**A disconfirming experiment.** Run the cleaning-then-post-process pattern and a features-first pipeline on one frozen set of 6-month validation windows with identical compute; if cleaning plus mean correction does not beat the features-first baseline consistently across windows, the lesson-01 direction does not transfer to that problem. This experiment is proposed, not measured. [claim:experiment-01]

**Relation to the M5 guide.** The [M5 Forecasting - Accuracy evidence map](/competitions/m5-forecasting-accuracy/) is the sibling temporal/tabular guide in this library. The two differ in prediction unit (28-day hierarchical daily sales vs hourly per-building meter readings), metric (hierarchy-weighted WRMSSE vs RMSLE), the documented validation difficulty (rolling-origin windows and hierarchy consistency vs leak-corrupted public split), and the axis on which top solutions diverged (hierarchy handling vs cleaning and post-processing). They are comparable as settings and outcomes (gradient-boosting ensembles won in both), not as scores. [claim:m5-differentiation-01]

## Sources, gaps, and corrections

The task, metric, data files, rules, lifecycle, and final standings are linked to Kaggle's official overview, Data, Rules and leaderboard pages (the leaderboard inspected both as a rendered page and through the Kaggle GetCompetition/GetLeaderboard API on 2026-12-07). The leak episode, winner table, dataset scale, and organizers' lessons come from the organizers' arXiv paper (Miller et al., 2020). The model descriptions, validation choices, leak handling, and unsuccessful attempts are from three independent participant write-ups (ranks 1-3), with the first-place ensemble kernel and the third-place reproduction repository registered as code sources. Solution-link discovery went through the curated kaggle.farid.one index; seven of its ten links remain unreviewed leads. [claim:task-01] [claim:data-01] [claim:rules-01] [claim:leak-01] [claim:winners-01] [claim:approach-1st-01] [claim:approach-2nd-01] [claim:approach-3rd-01]

Readable links: official overview <https://www.kaggle.com/competitions/ashrae-energy-prediction/overview>, data <https://www.kaggle.com/competitions/ashrae-energy-prediction/data>, rules <https://www.kaggle.com/competitions/ashrae-energy-prediction/rules>, leaderboard <https://www.kaggle.com/competitions/ashrae-energy-prediction/leaderboard>, organizers' paper <https://arxiv.org/abs/2007.06933>, first-place write-up <https://www.kaggle.com/competitions/ashrae-energy-prediction/writeups/isamu-matt-1st-place-solution-team-isamu-matt>, first-place ensemble kernel <https://www.kaggle.com/code/mmotoki/generalized-weighted-mean>, second-place write-up <https://www.kaggle.com/competitions/ashrae-energy-prediction/writeups/cha0s-2nd-place-solution>, second-place post-processing thread <https://www.kaggle.com/competitions/ashrae-energy-prediction/discussion/123528>, third-place write-up <https://www.kaggle.com/competitions/ashrae-energy-prediction/writeups/eagle4-3rd-place-solution>, third-place repository <https://github.com/chabir/kaggle_materials/tree/master/ASHRAE%20-%20Great%20Energy%20Predictor%20III%20-%203rd%7C3614>, and the curated index <https://kaggle.farid.one/>.

**Inspection note (2026-12-07).** Kaggle pages are JS-rendered; the overview, Data, Rules, leaderboard, write-up, discussion and kernel pages were inspected through the r.jina.ai rendering proxy with retry pacing, and the Kaggle API (GetCompetition/GetLeaderboard), GitHub API/raw fetches, and the arXiv abstract/HTML pages were fetched directly. Render states and sizes are recorded per source. The first-place write-up render (21.98 KB) and second-place render (19.56 KB) are larger than the batch-5 audit's earlier notes (7.7 KB / 7.0 KB) because of proxy rendering settings; the earlier notes were not re-verified and are treated as superseded by this inspection. The Data tab's file list rendered completely on inspection (six files); no material render gap remains for the official pages except the rule-gated file viewer, which was not accessed. Reviewer and review date are intentionally null for this draft; exact-head review is pending per docs/editorial-workflow.md. No material correction is recorded.

## Unresolved questions

- Can the second-place team's conditional code offer be located in any later release, and did the first-place team publish training code anywhere?
- What validation scores, hardware, and total-compute figures did any of the three teams actually measure (none are reported)?
- How exactly did the leak data influence each team's final submission selection, and what would the private standings have looked like without it?
- Can the paper's ranks 4-5 (Jun Yang; the Tsukuba team) be matched to full write-ups, and do the seven unreviewed curated links contain materially different approaches?
- Do the third-place write-up's "(6th on private LB)" remark and the post-processing thread's "14th. Public, without leak site-4" remark describe intermediate leaderboard states, and can either be reconciled with the official final rows?
