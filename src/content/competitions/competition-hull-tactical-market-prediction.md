---
schema_version: 1
id: competition-hull-tactical-market-prediction
meta_kaggle_id: '111543'
slug: hull-tactical-market-prediction
status: published
title: "Hull Tactical Market Prediction: portfolio construction over faint market signals, walk-forward validation, and a penalized-Sharpe metric"
summary: "An evidence map of the 2025-2026 financial-market forecasting competition in which participants predicted daily S&P 500 forward excess returns from ~140 anonymized market features and converted them into exposures between 0 and 2, scored by a Sharpe ratio penalized above 1.2x market volatility and for underperforming the market. The three reviewed accounts diverge on where the edge lives: 4th place (YannFb) used no machine learning at all — a pre-existing short-term mean-reversion alpha combined with inverse-volatility weighting and a volatility-targeting overlay — 61st place (Nikitas Rafael Nikitas) used a single LightGBM tuned on Spearman rank correlation with a deliberately binary {0,1} allocation as regularisation, and Keith Tyser (personal blog, rank unstated) trained a TabM ensemble for about 10 minutes of GPU time and judged every change by an 11-period walk-forward Sharpe. All three report the same structural fact: the public leaderboard was meaningless (its test set was a copy of the last 180 training date ids), so only temporal out-of-sample evaluation was trustworthy on a non-stationary, low-signal market series."
short_summary: "Daily S&P 500 return forecasting under penalized Sharpe: volatility targeting, binary allocation, and walk-forward validation."
reviewed_by: review-hull-247 subagent qwen4-35b-a3b
reviewed_at: '2026-12-09'
learning_card:
  outcome: "Explain how the reviewed Hull Tactical solutions placed the boundary between prediction and portfolio construction on a low-signal market series, how each built walk-forward or time-series validation when the public leaderboard was designed to be meaningless, and why the documented compute is modest (minutes-scale TabM training, single LightGBM, no tuned ensembling) against a penalized-Sharpe metric."
  prerequisites:
    - "Understand risk-adjusted return metrics (Sharpe ratio), leverage-constrained exposure decisions, and why financial return series are non-stationary and low-signal."
    - "Understand walk-forward validation with an embargo and time-series cross-validation, and why random splits mislead on temporal data."
  actual_data_access:
    instructions: "For actual-data work, obtain authorized access to train.csv and the mock test.csv from the official data page after signing in and accepting the competition rules (license 'Subject to Competition Rules' per the competition API, identity verification required per the API; the data page states the organizers will periodically publish the data on their website after the competition ends). The hidden/private test set was served through the evaluation API during the forecasting phase and is not bundled. No executed project is published here."
    url: https://www.kaggle.com/competitions/hull-tactical-market-prediction/data
learning_goals:
  - "Compare a no-ML portfolio-construction solution, a single gradient-boosting model with binary allocation, and a TabM deep ensemble under a penalized-Sharpe metric on the same market data."
  - "Design validation for a non-stationary market series when the public leaderboard is explicitly meaningless: walk-forward splits with embargo, time-series folds, and live-data batches."
  - "Evaluate when robustness choices (volatility targeting, binary allocation, inverse-volatility weighting) contribute more to a risk-adjusted score than predictive improvements."
kaggle_bible_completeness_level: 2
kaggle_bible_completeness_label: evidence-map
editorial_status: published
kaggle_slug: hull-tactical-market-prediction
competition_url: https://www.kaggle.com/competitions/hull-tactical-market-prediction
end_date: '2026-06-25'
coverage: reviewed
modalities:
  - tabular
tasks:
  - forecasting
dataset_characteristics:
  - temporal
  - distribution-shift
metrics:
  - id: hull-sharpe
    name: "Hull Competition Sharpe"
    direction: maximize
    aggregation: "Risk-adjusted Sharpe ratio of the exposure-weighted strategy against the S&P 500, with two penalties documented by the reviewed authors: a volatility penalty when strategy volatility exceeds 1.2x market volatility, and a quadratic penalty when the strategy underperforms the market mean. The Augustin690 repository's metric implementation computes strategy returns as rf*(1-positions) + positions*forward_returns, annualizes the Sharpe by sqrt(252), multiplies the Sharpe by 1/(vol_penalty * return_penalty) with vol_penalty = 1 + max(0, strategy_vol/market_vol - 1.2) and return_penalty = 1 + (return_gap^2)/100 where return_gap = max(0, market_mean - strategy_mean), and caps the score at 1,000,000. The competition API records evaluation algorithm id 4740 'Hull Competition Sharpe', isMax true, evaluation kernel id 92174585, and score truncation at 3 decimals; the official Evaluation-section text was not captured in the inspected renders (the overview render returned only the Description section, and the metric kernel page render returned page metadata without the notebook body), so the penalty formulas are author-reported and corroborated by two independent accounts."
    source_id: source-hull-official-api
solution_ids:
  - solution-hull-4th-yannfb
  - solution-hull-61st-nikitas
  - solution-hull-keithtyser-tabm
practice_ids:
  - practice-validation-checks
  - practice-leakage-boundaries
source_ids:
  - source-hull-official-api
  - source-hull-official-leaderboard-api
  - source-hull-official-overview
  - source-hull-official-data
  - source-hull-official-rules
  - source-hull-official-leaderboard
  - source-hull-meta-inventory
  - source-hull-discovery-index
  - source-hull-4th-writeup
  - source-hull-61st-writeup
  - source-hull-keithtyser-blog
  - source-hull-augustin690-code
  - source-hull-metric-kernel
claims:
  - id: task-01
    statement: "Hull Tactical - Market Prediction (Kaggle id 111543, host Hull Tactical, launched 2025-09-16, deadline 2026-06-25T23:59:00Z, closed) asked participants to predict the daily forward excess returns of the S&P 500 from an anonymized daily feature set and to convert the predictions into a betting strategy with exposure between 0 and 2 (0 = risk-free/cash position, 1 = full market exposure, 2 = leveraged long) while staying within a 120% volatility constraint; the overview frames the competition as a direct test of the Efficient Market Hypothesis, and the host states its own production approach 'blends a handful of quantitative models to adjust market exposure at the close of each trading day'."
    kind: source-reported
    evidence:
      - source_id: source-hull-official-data
        locator: "Competition Phases and Data Updates; Files (train.csv columns, test.csv columns)"
        support_summary: "The data page states the competition 'challenges you to predict the daily returns of the S&P 500 index using a tailored set of market data features', describes the two phases, and lists the train.csv feature families (M*, E*, I*, P*, V*, S*, MOM*, D*) plus forward_returns, risk_free_rate and market_forward_excess_returns."
      - source_id: source-hull-official-overview
        locator: "Description section (rendered portion)"
        support_summary: "The rendered overview Description frames the task as predicting excess returns with 'a betting strategy designed to outperform the S&P 500 while staying within a 120% volatility constraint', and describes the host's own model blending quantitative models to adjust market exposure daily."
      - source_id: source-hull-keithtyser-blog
        locator: "The Competition section"
        support_summary: "The blog describes the exposure scale as daily market exposure between 0 (100% cash) and 2 (200% leveraged long), scored on risk-adjusted returns with volatility and underperformance penalties, with ~140 features and daily data spanning decades."
      - source_id: source-hull-augustin690-code
        locator: "Trading Signal Logic; convert_ret_to_signal (utils.py)"
        support_summary: "The repository README documents the signal scale (0 = risk-free assets, 1 = a position the README labels 'market-neutral' but whose metric formula below treats as full market exposure, 2 = fully invested in the S&P 500, with linear interpolation), implemented as clip(ret * SIGNAL_MULTIPLIER + 1, 0, 2) with SIGNAL_MULTIPLIER = 400.0."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Historical competition task as framed by the host and the official data page; the exact exposure-to-return mechanics of the scored strategy are documented only through the authors' metric implementations."
    limitations: "The overview render captured only the Description section; the official task wording in the unrendered sections (Evaluation, Timeline) was not inspected. The '120% volatility constraint' wording comes from the rendered Description and from the authors' penalty descriptions."
  - id: metric-01
    statement: "The official metric is the Hull Competition Sharpe, maximized (evaluation algorithm id 4740, evaluation kernel id 92174585, score truncation 3 decimals per the competition API). As implemented by the reviewed authors it is a Sharpe ratio of the exposure-weighted strategy — strategy returns rf*(1-positions) + positions*forward_returns, annualized by sqrt(252) — divided by a volatility penalty (1 + max(0, strategy_vol/market_vol - 1.2)) and a quadratic return-gap penalty (1 + (max(0, market_mean - strategy_mean))^2 / 100), capped at 1,000,000; both penalties are documented qualitatively by the Keith Tyser blog (volatility penalty above 1.2x market vol, quadratic underperformance penalty) and quantitatively by the Augustin690 repository's score.py implementation."
    kind: source-reported
    evidence:
      - source_id: source-hull-official-api
        locator: "evaluationAlgorithm {id 4740, name 'Hull Competition Sharpe', isMax true, kernelId 92174585}; scoreTruncationNumDecimals 3"
        support_summary: "The competition API records the metric identity, maximization direction, evaluation-kernel id and 3-decimal score truncation."
      - source_id: source-hull-augustin690-code
        locator: "score.py hull_metric_from_arrays code block; Competition Metric section"
        support_summary: "The README reproduces the metric implementation: strategy returns, sqrt(252)-annualized Sharpe, vol_penalty = 1 + max(0, strategy_vol/market_vol - 1.2), return_penalty = 1 + return_gap^2/100 with return_gap = max(0, market_mean - strategy_mean), adjusted_sharpe = sharpe / (vol_penalty * return_penalty), capped at 1e6."
      - source_id: source-hull-keithtyser-blog
        locator: "The Competition section (metric description)"
        support_summary: "The blog states the metric is an adjusted Sharpe ratio with two penalties: volatility penalty if strategy vol exceeds 1.2x market vol, and a quadratic return penalty for lagging the market."
      - source_id: source-hull-official-overview
        locator: "Description section (120% volatility constraint wording)"
        support_summary: "The rendered overview Description requires outperforming the S&P 500 'while staying within a 120% volatility constraint', consistent with the 1.2x volatility penalty threshold."
      - source_id: source-hull-metric-kernel
        locator: "Page metadata render (title, owner, license, collaborators); notebook body not rendered"
        support_summary: "The metric kernel page confirms the metric artifact 'Hull Competition Sharpe' owned by Kaggle Competition Metrics, published 2025-09-19, Apache 2.0, Python, tags Regression and Competition Metric; the page render returned metadata only, so the kernel code was not inspected."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Metric identity is official (API + kernel page); the penalty formulas are author-reported implementations of the metric, not inspected kernel code."
    limitations: "The official Evaluation-section text and the metric kernel's notebook body were not captured in the 2026-12-08/09 renders, so the exact official formula (including the sqrt(252) annualization and the 1e6 cap) rests on two mutually corroborating author accounts; the cap and annualization are not confirmed in any official render."
  - id: data-01
    statement: "The training data is train.csv — daily market data 'stretching back decades' with extensive missing values early on — with anonymized feature families M* (market dynamics/technicals), E* (macro), I* (interest rates), P* (price/valuation), V* (volatility), S* (sentiment), MOM* (momentum) and D* (binary), plus train-only targets forward_returns, risk_free_rate (federal funds rate) and market_forward_excess_returns (forward returns minus the rolling five-year mean, winsorized by median absolute deviation with criterion 4); the mock test.csv carries date_id, the same feature columns, an is_scored flag and one-day-lagged target columns; the public leaderboard test set was a copy of the last 180 date ids in train.csv, so public scores were not meaningful, and the forecasting phase served test data through the kaggle_evaluation API; the data page states the organizers will periodically publish the data on their website after the competition ends."
    kind: source-reported
    evidence:
      - source_id: source-hull-official-data
        locator: "Files (train.csv, test.csv, kaggle_evaluation/); Competition Phases and Data Updates"
        support_summary: "The rendered data page lists every column family and the three train-only targets, describes the winsorized excess-return construction, the 180-date-id public test copy, the is_scored flag, the lagged target columns, the evaluation API, and the post-competition data publication plan."
      - source_id: source-hull-official-api
        locator: "license {id 42, name 'Subject to Competition Rules', agreementRequired false}; requiresIdentityVerification true; rowIdColumnName date_id; requiredSubmissionFilename submission.parquet"
        support_summary: "The competition API records the license name and the absence of a separate agreement gate, identity-verification requirement, row-id column and required submission filename."
      - source_id: source-hull-keithtyser-blog
        locator: "The Competition section; Walk-Forward Validation section"
        support_summary: "The blog corroborates the ~140-feature daily dataset spanning decades and quotes the organizers' own warning that direct training on the full training set can overfit and inflate leaderboard scores, with the organizers' internal approach being walk-forward models on non-overlapping out-of-sample periods."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official data-page description; no data files were downloaded for this record. Row counts are not stated on the data page; the Keith Tyser blog reports approximately 8,000 training rows."
    limitations: "The exact training-row count and date range are author-reported (8,000 rows per the blog); the official page does not state them. The hidden/private test set was served through the evaluation API and was never inspected."
  - id: rules-01
    statement: "The rendered rules page sets a maximum team size of 5, permits team mergers by the team leader, allows 5 submissions per day with up to 2 final submissions for judging, restricts competition data to competition and Kaggle-forum use, permits external data only when publicly available and equally accessible at no cost (or meeting the host's Reasonableness Standard) with the source and transformations shared, permits automated machine learning tools under proper licensing, grants the sponsor a worldwide non-exclusive perpetual license to winning submissions and their source code, and obliges winners to deliver the final model's software code with documentation sufficient to reproduce the approach; the competition API records onlyAllowKernelSubmissions true (kernel-only submissions), maxDailySubmissions 5, numScoredSubmissions 2, submission.parquet as the required submission file, and maxCpuRuntimeMinutes/maxGpuRuntimeMinutes of 540 each."
    kind: source-reported
    evidence:
      - source_id: source-hull-official-rules
        locator: "Competition-Specific Terms sections 5-7; Competition-Specific Rules sections 1-8 (team limits, submission limits, data access, winner license, external data and tools, winner's obligations)"
        support_summary: "The full render documents the team size, submission cadence, data-use restriction, external-data conditions with the Reasonableness Standard, AMLT permission, winner license scope and the code-delivery obligation."
      - source_id: source-hull-official-api
        locator: "onlyAllowKernelSubmissions true; maxDailySubmissions 5; numScoredSubmissions 2; requiredSubmissionFilename submission.parquet; rowIdColumnName date_id; maxCpuRuntimeMinutes 540; maxGpuRuntimeMinutes 540; maxTeamSize 5"
        support_summary: "The API records kernel-only submission enforcement, the submission cadence, the submission file format, the row-id column, the 540-minute runtime caps and the team-size limit, corroborating the rendered rules."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Historical competition rules as rendered on 2026-12-09; the render was complete. The rules page defers timeline dates to the Overview > Timeline page, which was not captured in the overview render."
    limitations: "The rendered rules do not require a public write-up or notebook for prize eligibility (unlike some recent competitions); the winner's obligations are code delivery and license grant. Whether any reviewed team used external data is not addressed in the inspected write-ups — the 4th-place author's alpha predates the competition as personal research, which the write-up does not classify under the external-data rules."
  - id: prizes-01
    statement: "Total prizes were USD 100,000 across 6 placements: 1st $50,000, 2nd $25,000, 3rd $10,000, and 4th through 6th $5,000 each. The competition API records reward {id USD, quantity 100000} with numPrizes 6, and the repository inventory row for id 111543 records reward USD 100000 with num_prizes 6."
    kind: source-reported
    evidence:
      - source_id: source-hull-official-rules
        locator: "Competition-Specific Terms section 5 (TOTAL PRIZES AVAILABLE: $100,000)"
        support_summary: "The rendered rules list the six prize amounts: $50,000 / $25,000 / $10,000 / $5,000 / $5,000 / $5,000."
      - source_id: source-hull-official-api
        locator: "reward {id USD, quantity 100000}; numPrizes 6"
        support_summary: "The API records the USD 100,000 total and the six-prize count."
      - source_id: source-hull-meta-inventory
        locator: "data/competition-inventory.csv row id=111543 (reward USD 100000, num_prizes 6)"
        support_summary: "The inventory row corroborates the reward total and prize count."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official prize structure as rendered and as recorded by the API; the competition closed 2026-06-25 with finalLeaderboardHasBeenVerified true."
    limitations: "No official prize-winner announcement was inspected; the top-6 placements come from the leaderboard API (inTheMoney true for ranks 1-6)."
  - id: leaderboard-01
    statement: "Kaggle's final leaderboard API lists lunalu at rank 1 with private 3.845, FastScramblers at rank 2 with 3.842, wynzaro at rank 3 with 3.533, YannFb at rank 4 with 3.347, wen chong yu at rank 5 with 3.288 and Daniel Ferreira NIAS-IA at rank 6 with 3.281 — all GOLD and in the money — with the rendered leaderboard page omitting rank 4 while matching the API's private scores at every rank it shows (1-3 and 5-49); the API's public leaderboard rows all carry displayScore 0.000 and place the top private teams at public ranks 3164, 2246, 2964 and 2989, consistent with the API disclaimer that the public leaderboard used approximately 83% of the test data and with the data page's statement that the public test set was a copy of the last 180 training date ids; the API reports 3,294 leaderboard rows (including the benchmark team 'sample_submission.parquet'), totalTeams 3677 and totalSubmissions 5612, while the repository inventory row records 3,293 teams — the API leaderboard row count of 3,294 matches the inventory figure once the benchmark row is excluded, and the API's totalTeams 3677 remains an unresolved discrepancy; 5 teams carry solution-write-up URLs (ranks 4, 61, 100, 163, 225) and every recorded last-submission date falls between 2025-09-02 and 2025-12-15."
    kind: source-reported
    evidence:
      - source_id: source-hull-official-leaderboard-api
        locator: "privateLeaderboard ranks 1-6 and ranks 61/100/163/225; publicLeaderboard rows (displayScore 0.000 throughout); teams array (3,294 entries, 5 solutionWriteUpUrl values, lastSubmissionDate range 2025-09 to 2025-12)"
        support_summary: "The API names the top six teams and scores, shows every public row at 0.000 with the top private teams ranked 2246-3164 publicly, counts 3,294 rows including one benchmark team, lists the 5 write-up-bearing teams, and records last-submission dates only through 2025-12-15."
      - source_id: source-hull-official-leaderboard
        locator: "Rendered standings ranks 1-49; 'The private leaderboard is calculated with all of the test data'; 'This competition has completed'"
        support_summary: "The rendered page shows ranks 1-3 and 5-49 matching the API private scores exactly, omits rank 4, states the private leaderboard uses all test data, and confirms finality."
      - source_id: source-hull-meta-inventory
        locator: "data/competition-inventory.csv row id=111543 (total_teams 3293, total_competitors 4096, total_submissions 5612, final_leaderboard_verified true)"
        support_summary: "The inventory row records 3,293 teams and the verified final-leaderboard state; the API's 3,294 leaderboard rows include the benchmark team, matching 3,293 real teams."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official final standings as of the 2026-12-08/09 inspection; the API is the registered anchor for the rank-4 row the render omits and for the zeroed public scores."
    limitations: "The public leaderboard's zeroed displayScores mean no public score can be anchored from the API for any reviewed team; the 3677-vs-3293 team-count discrepancy between the live API and the September inventory snapshot is unresolved; the interaction between the 2026-06-25 deadline field and the observed December-2025 submission cutoff is not explained in the inspected sources (the forecasting-phase monthly live-data batches are author-reported by the 61st-place write-up). The farid curated index lists only the 4th-place write-up against the API's five write-up-bearing teams; the index is a discovery lead (source-hull-discovery-index, registered but not cited as standings evidence here) and the write-up-count comparison is carried in the gaps claim."
  - id: lesson-01
    statement: "The three reviewed accounts diverge on where the edge lives in a low-signal market series, but converge on treating portfolio construction and honest temporal validation as the primary levers: 4th place (YannFb, private 3.347) used no machine learning at all — a short-term mean-reversion alpha researched before the competition, combined with inverse-volatility weighting over auxiliary stabilizer signals and a volatility-targeting overlay clipped to [0,2] — and states the volatility-targeting overlay 'contributed more to the final leaderboard score than almost any modification to the alpha itself'; 61st place (Nikitas Rafael Nikitas, private 2.565) used a single LightGBM regression tuned by Optuna on mean Spearman rank correlation across four time-series folds and deliberately restricted allocation to the binary {0,1} actions as regularisation, reporting that dynamic 0-2 allocations scored consistently lower; Keith Tyser (personal blog, rank unstated, private score not recorded) trained a TabM ensemble for about 10 minutes of GPU time across 13 seeds and judged every change by an 11-period walk-forward Sharpe, concluding 'Markets are efficient. The signal is faint' and that additional complexity beyond volatility-adaptive exposure scaling injected noise."
    kind: editorial-inference
    evidence:
      - source_id: source-hull-4th-writeup
        locator: "High-level philosophy; Portfolio construction (inverse-volatility weighting, volatility targeting); Simplicity over optimization; Performance Summary"
        support_summary: "The write-up states the portfolio-construction framing, the no-ML design, the inverse-volatility and volatility-targeting components, the claim that the overlay contributed more than alpha modifications, and the deliberate absence of tuning and ensembling."
      - source_id: source-hull-61st-writeup
        locator: "Sections 2-4 (single LightGBM, rank-correlation optimisation, binary allocation); Lessons learned"
        support_summary: "The write-up documents the single-model choice over CatBoost/XGBoost ensembles, the Spearman-based Optuna tuning, the binary {0,1} allocation as regularisation with dynamic allocations scoring lower, and the robustness-over-complexity lesson."
      - source_id: source-hull-keithtyser-blog
        locator: "The Model; The Exposure Mapping; What Worked; What Didn't Work; What I Learned"
        support_summary: "The blog documents the TabM configuration and 10-minute training, the volatility-adaptive exposure scaling (+12% WFO Sharpe), the ablation table, the failures of added complexity (including PiecewiseLinearEmbeddings at -68%), and the 'signal is faint' conclusion."
    supports_claim_refs:
      - solution-hull-4th-yannfb#portfolio-01
      - solution-hull-4th-yannfb#vol-targeting-01
      - solution-hull-61st-nikitas#binary-allocation-01
      - solution-hull-keithtyser-tabm#exposure-01
    reproduction_ids: []
    conditions: "Editorial synthesis of three independently reviewed accounts (two Kaggle write-ups and one personal blog) from the same competition; the blog account predates the final results and states no leaderboard rank."
    limitations: "Three solutions cannot establish a general procedure; the reviewed accounts span ranks 4 through 61 and one unranked blog, so they are not a podium-comparable set — the top three private teams (lunalu, FastScramblers, wynzaro) published no write-ups and their approaches are unknown; the blog's WFO Sharpe (3.39) is a different statistic from the leaderboard private scores (top 3.845) and must not be compared to them."
  - id: validation-lesson-01
    statement: "All three reviewed authors built their own temporal evaluation because the public leaderboard was designed to be meaningless: the official data page states the public test set was a copy of the last 180 date ids in train.csv and that 'leaderboard scores during this phase are not meaningful', the organizers' warning quoted by the Keith Tyser blog says direct training on the full training set inflates leaderboard scores, and the API's public rows confirm the effect (every displayScore 0.000; the top private teams sat at public ranks 2246-3164). YannFb used walk-forward validation with almost no hyperparameter optimization; Nikitas used four-fold time-series cross-validation with chronological splits ('random splits would not represent how the model would operate on future market observations') plus monthly batches of genuinely unseen live data during the forecasting phase; Keith ran an 11-period walk-forward scheme (756-day training window, 84-day out-of-sample window, 7-day embargo) and made the Sharpe of the per-period competition metric his 'north star' — preferring a mean 2.0/std 0.5 model over a mean 2.5/std 1.5 model as more trustworthy."
    kind: editorial-inference
    evidence:
      - source_id: source-hull-official-data
        locator: "Competition Phases and Data Updates; Files (test.csv 180-date-id copy note)"
        support_summary: "The data page states the public test set is a copy of the last 180 train date ids, that public leaderboard scores are not meaningful in the training phase, and that the forecasting phase serves test data through the evaluation API."
      - source_id: source-hull-keithtyser-blog
        locator: "Why the Public Leaderboard Was Useless; Walk-Forward Validation"
        support_summary: "The blog quotes the organizers' overfitting warning and documents the 756/84/7 walk-forward design with 11 non-overlapping periods and the Sharpe-of-period-metrics trust criterion."
      - source_id: source-hull-61st-writeup
        locator: "Section 2 (four-fold time-series cross-validation); opening paragraphs (monthly batches of unseen live data)"
        support_summary: "The write-up documents chronological four-fold validation and the monthly live-data batches the leaderboard evolved through."
      - source_id: source-hull-4th-writeup
        locator: "Opening paragraph; Simplicity over optimization"
        support_summary: "The write-up states the solution used 'only walk-forward validation and almost no hyperparameter optimization' and lists the absence of grid search, Bayesian optimization, cross-validation and ensembling."
      - source_id: source-hull-official-leaderboard-api
        locator: "publicLeaderboard displayScore 0.000 for all 3,294 rows; public ranks of private top-4 teams"
        support_summary: "The API's zeroed public scores and the top private teams' public ranks 2246-3164 corroborate that public leaderboard movement carried no signal for final placement."
    supports_claim_refs:
      - solution-hull-4th-yannfb#validation-01
      - solution-hull-61st-nikitas#rank-tuning-01
      - solution-hull-keithtyser-tabm#wfo-validation-01
    reproduction_ids: []
    conditions: "Editorial synthesis of three author-reported validation regimes plus the official data-page statement; the live-data monthly batches are author-reported (61st place) and consistent with the data page's forecasting-phase description."
    limitations: "No two regimes are directly comparable — they validate different artifacts (rule-based allocation pipelines vs gradient-boosting regressions vs TabM ensembles) — and none reports a controlled correlation study between offline validation and final placement; the 61st place explicitly notes offline validation 'cannot fully reproduce the uncertainty of future deployment'."
  - id: compute-01
    statement: "The reviewed evidence documents modest compute throughout: the Keith Tyser blog reports TabM training 'took about 10 minutes on GPU for all 13 seeds' on approximately 8,000 training rows with a tight iteration loop ('Ideas could be tested in minutes'); YannFb ran 'a handful of complete experiments' over the entire competition with a deterministic pipeline and no tuning; Nikitas trained a single LightGBM with Optuna over four time-series folds; the Augustin690 repository pipeline is CPU-oriented (polars, scikit-learn, joblib parallelization, no GPU mentioned) with best cross-validation scores around 0.45 (ElasticNet) and 0.42 (GradientBoosting); and the competition itself capped kernel runtimes at 540 CPU/GPU minutes (API) with kernel-only submissions. No reviewed account reports a heavy GPU budget, and the top three private teams published no write-ups, so their compute is unknown."
    kind: source-reported
    evidence:
      - source_id: source-hull-keithtyser-blog
        locator: "The Model (training-time sentence); Feature Engineering; What I Learned (iteration-loop paragraph)"
        support_summary: "The blog states the ~10-minute GPU training for all 13 TabM seeds and the minutes-scale iteration loop; the PiecewiseLinearEmbeddings discussion gives the ~8,000-row training-set scale."
      - source_id: source-hull-4th-writeup
        locator: "Starting point; Simplicity over optimization"
        support_summary: "The write-up states that only a handful of complete experiments were run during the entire competition and the pipeline was deterministic with few parameters."
      - source_id: source-hull-61st-writeup
        locator: "Sections 2-3 (single LightGBM, Optuna tuning)"
        support_summary: "The write-up documents a single LightGBM regression with Optuna hyperparameter search over four time-series folds — no heavy training budget reported."
      - source_id: source-hull-augustin690-code
        locator: "Dependencies; Current Best Results; Parallelization"
        support_summary: "The repository lists CPU-side dependencies (polars, scikit-learn, numpy, pandas, joblib) and reports best CV scores ~0.45/0.42 with seed-level parallelization (~4-5x speedup)."
      - source_id: source-hull-official-api
        locator: "maxCpuRuntimeMinutes 540; maxGpuRuntimeMinutes 540; onlyAllowKernelSubmissions true"
        support_summary: "The competition API caps kernel runtimes at 540 minutes per environment and enforces kernel-only submissions."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Author-reported figures; the blog's 10-minute figure covers the final 13-seed TabM training, not the full experimentation history; YannFb and Nikitas report no wall-clock figures at all."
    limitations: "The 10-minute figure is a single author-reported number without hardware detail (GPU model unspecified); no reviewed team reports total experimentation cost; the top-3 teams' compute is unknown because they published nothing; the 540-minute kernel cap is a platform limit, not a measured usage."
  - id: gaps-01
    statement: "This evidence map is bounded by source gaps — the top three private teams (lunalu 3.845, FastScramblers 3.842, wynzaro 3.533) published no write-ups and are not covered; the leaderboard API confirms 5 write-up-bearing teams (ranks 4, 61, 100, 163, 225) while the farid curated index lists only the 4th-place write-up, leaving the 100th-, 163rd- and 225th-place accounts uninspected; the overview page render captured only the Description section across two attempts (identical 2,893 bytes), so the official Evaluation, Prizes and Timeline sections were not inspected; the metric kernel page rendered as metadata only (no notebook body); the zeus75 portfolio-optimization notebook rendered as metadata only (its displayed 'Best Score 17.396' belongs to the meaningless public phase and is recorded, not interpreted); the community discussion 608088 ('Stop wasting your time here!', critiquing Sharpe ratios above 3.0 and negative R2 in public notebooks) was surfaced by search but not inspected; the Augustin690 repository was inspected at README level only; and no code, data, weights or notebooks were downloaded or executed for this record — so those remain leads, not evidence."
    kind: editorial-inference
    evidence:
      - source_id: source-hull-official-leaderboard-api
        locator: "teams array (5 solutionWriteUpUrl values); privateLeaderboard ranks 1-3 (no write-up URLs)"
        support_summary: "The API shows the top three teams carry no write-up URLs and exactly 5 teams do; only ranks 4 and 61 were reviewed."
      - source_id: source-hull-discovery-index
        locator: "farid index block (1 listed solution) and the /writeups route render (1,419-byte shell, 2026-12-09)"
        support_summary: "The curated index lists only the 4th-place write-up; the competition's own /writeups index route rendered only a 'We can't find that page' shell through the proxy."
      - source_id: source-hull-official-overview
        locator: "Render state, two attempts 2026-12-08 and 2026-12-09 (identical 2,893 bytes, Description only)"
        support_summary: "Both overview renders returned the same Description-section content; Evaluation/Prizes/Timeline sections were absent."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Coverage statement as of the 2026-12-08/09 inspection pass."
    limitations: "The 3 unreviewed write-up teams (ranks 100, 163, 225) could change the comparative picture; they were not inspected. The 2026-12-08 audit brief separately surfaced the zeus75 optimization notebook and the keithtyser blog as search-level leads; both were inspected at the recorded render states, and the discussion 608088 critique remains uninspected."
---

# Hull Tactical Market Prediction: portfolio construction over faint market signals, walk-forward validation, and a penalized-Sharpe metric

## At a glance

Hull Tactical - Market Prediction (Kaggle id 111543, September 2025 – June 2026; host Hull Tactical, an ETF asset allocator, Featured, USD 100,000 across 6 cash prizes, 3,293 teams per the inventory row / 3,677 per the live API — discrepancy recorded) asked participants to predict the daily forward excess returns of the S&P 500 from ~140 anonymized daily features and convert the predictions into exposures between 0 (risk-free) and 2 (leveraged long) while staying within a 120% volatility constraint [claim:task-01]. Scoring was the Hull Competition Sharpe — a risk-adjusted Sharpe ratio divided by a volatility penalty above 1.2x market volatility and a quadratic penalty for underperforming the market [claim:metric-01]. The instructive part is what three reviewed accounts did when the signal is faint and the public leaderboard is designed to mislead: 4th place (YannFb, private 3.347) used no machine learning at all — a pre-existing mean-reversion alpha plus inverse-volatility weighting and a volatility-targeting overlay [claim:lesson-01]; 61st place (Nikitas Rafael Nikitas, private 2.565) used a single LightGBM tuned on Spearman rank correlation with a deliberately binary {0,1} allocation as regularisation [claim:lesson-01]; and Keith Tyser's personal blog (rank unstated) trained a TabM ensemble in about 10 minutes of GPU time and judged everything by an 11-period walk-forward Sharpe [claim:lesson-01]. This is the project's first financial-market record: unlike the M5 retail-sales and Godaddy business-density forecasting guides, the target here is a non-stationary, low-signal market series where portfolio construction and honest temporal validation — not predictive complexity — carry the documented weight.

**Coverage:** reviewed. Three solution records are registered — 4th place (YannFb), 61st place (Nikitas Rafael Nikitas) and the Keith Tyser blog account (rank unknown, recorded honestly as a non-Kaggle source) — each backed by its fully inspected write-up, plus official competition sources (competition and leaderboard APIs; overview, data, rules and leaderboard renders), the meta-Kaggle inventory row, the farid curated discovery index, the Augustin690 team repository, the metric-kernel page render and the zeus75 optimization-notebook metadata render. Official pages were inspected through the r.jina.ai rendering proxy and the APIs as direct JSON GETs during the overnight pass of 2026-12-08 into 2026-12-09 (Europe/Warsaw); the keithtyser.com blog and the GitHub repository were fetched directly the same night. The leaderboard API confirms 5 write-up-bearing teams; the farid index lists only one of them; the top three private teams published nothing, so the reviewed set spans ranks 4, 61 and one unranked blog rather than a podium [claim:gaps-01].

**Suggested first experiment — editorial inference:** before training anything, build the evaluation harness the three accounts converged on: a walk-forward split with an embargo (the Keith Tyser design: 756-day train, 84-day out-of-sample, 7-day embargo, 11 non-overlapping periods [View evidence](#evidence-solution-hull-keithtyser-tabm-wfo-validation-01)) and the Sharpe-of-period-metric trust criterion he used to prefer consistent models over lucky ones. Then test the documented allocation lever before any model: the 4th place reports the volatility-targeting overlay contributed more to the final score than almost any alpha modification, and the 61st place reports binary {0,1} allocation beat dynamic 0-2 allocations [View evidence](#evidence-solution-hull-61st-nikitas-binary-allocation-01). A bounded first experiment is to take any naive return forecast (even the mean), apply inverse-volatility weighting plus volatility targeting clipped to [0,2], and measure the period-wise metric spread before concluding the forecasting problem is unsolvable — this is a design sketch supported by [claim:lesson-01], not a reproduction.

## Evidence summary

Three independent accounts were inspected during the 2026-12-08/09 pass, each anchored to the leaderboard API's official ranks and private scores where a Kaggle placement exists. The 4th-place account (YannFb, private 3.347, GOLD, in the money) is a portfolio-construction case: a short-horizon mean-reversion alpha researched before the competition and deliberately not tuned for it, combined with auxiliary stabilizer signals through inverse-volatility weighting, then rescaled by a volatility-targeting overlay clipped to the competition's [0,2] exposure bounds; the author reports the overlay contributed more than almost any alpha modification, ran only "a handful of complete experiments", and used no grid search, Bayesian optimization, cross-validation or ensembling [View evidence](#evidence-solution-hull-4th-yannfb-vol-targeting-01). The 61st-place account (Nikitas Rafael Nikitas, private 2.565, SILVER) is a single-model case: 14 selected features expanded by lags and rolling statistics into 224 temporal features, one LightGBM regression tuned by Optuna on mean Spearman rank correlation across four time-series folds, and a binary {0,1} allocation treated as regularisation — with multi-model ensembling and dynamic allocations both reporting lower scores [View evidence](#evidence-solution-hull-61st-nikitas-rank-tuning-01). The Keith Tyser blog account (personal site, published 2025-12-16, no rank stated, blog predates final results) is a modest-compute case: a TabM batch-ensembled MLP (d_block 512, 6 blocks, 24 internal members, 13 outer seeds) trained in about 10 minutes of GPU time, with percentile features, regime flags and volatility-adaptive exposure scaling judged by an 11-period walk-forward Sharpe (final 3.39, up from ~0.5) — and a long list of complexity additions that each hurt [View evidence](#evidence-solution-hull-keithtyser-tabm-ablation-01). Known gaps (2026-12-08/09 inspection): the top three private teams published no write-ups, the farid index lists only the 4th-place account, the overview render captured only the Description section, and the metric kernel and zeus75 notebook rendered as metadata only [claim:gaps-01].

## Problem, data, and evaluation

The task is daily excess-return prediction over a non-stationary market series: train.csv carries anonymized feature families M* (market dynamics/technicals), E* (macro), I* (interest rates), P* (price/valuation), V* (volatility), S* (sentiment), MOM* (momentum) and D* (binary) covering decades of daily observations with extensive missing values early on, plus train-only targets forward_returns, risk_free_rate and market_forward_excess_returns — the latter computed by subtracting the rolling five-year mean and winsorizing by median absolute deviation (criterion 4) [claim:data-01]. The host Hull Tactical runs an ETF that dynamically allocates between equities and cash, and frames the competition as a direct test of the Efficient Market Hypothesis: "It points in the right direction, but with a blurry compass" [claim:task-01]. Predictions become exposures in [0,2] — 0 = risk-free/cash, 1 = full market, 2 = leveraged long — implemented by the reviewed authors as linear scaling with clipping (the Augustin690 pipeline multiplies predicted returns by 400 and clips).

The metric is the Hull Competition Sharpe, maximized [claim:metric-01]. The official Evaluation-section text was not captured in the inspected renders, so the formula rests on two mutually corroborating author accounts: a sqrt(252)-annualized Sharpe of the exposure-weighted strategy, divided by a volatility penalty (1 + max(0, strategy_vol/market_vol − 1.2)) and a quadratic underperformance penalty (1 + return_gap²/100), capped at 1,000,000. Two structural facts shaped every reviewed solution. First, the public leaderboard was meaningless by construction: its test set was a copy of the last 180 date ids in train.csv, the data page says public scores "are not meaningful" in the training phase, and the API confirms the effect — every public displayScore is 0.000 and the top private teams sat at public ranks 2246-3164 [claim:leaderboard-01]. Second, the competition ran in two phases — a model-training phase on historical data, then a forecasting phase where the evaluation API served test data through monthly batches (the 61st-place author describes "monthly batches of genuinely unseen live data") [claim:validation-lesson-01]. The rules render is complete: team size 5, 5 submissions/day with 2 final, kernel-only submissions (submission.parquet, row id date_id), 540-minute CPU/GPU runtime caps, external data only when public and shared, and a winner's code-delivery obligation [claim:rules-01]. Prize structure: $50,000 / $25,000 / $10,000 / $5,000 / $5,000 / $5,000 [claim:prizes-01].

## Approaches

The 4th-place solution is explicitly "not a typical Kaggle workflow": no machine learning model, walk-forward validation and almost no hyperparameter optimization [View evidence](#evidence-solution-hull-4th-yannfb-alpha-01). The core signal is a short-horizon mean-reversion indicator researched before the competition as personal quantitative research and validated outside the Kaggle environment; the author deliberately avoided tuning it for the competition on the grounds that a signal with economic rationale that survives multiple market environments is better left alone than fitted to noise. The work went into portfolio construction. Because the primary alpha is sparse, the author combined it with a few additional low-alpha signals whose purpose was not prediction but a smoother exposure profile, weighting them by inverse volatility (w_i = σ_i⁻¹ / Σσ_j⁻¹ over rolling signal volatilities) — no optimization problem, no covariance estimation, automatic downweighting of unstable signals, and the side effect that the strongest alpha does not receive the largest weight. A volatility-targeting overlay then rescaled total exposure by L_t = σ_target / σ̂_portfolio with the volatility estimated over a long window and updated periodically, clipping the result to the competition's [0,2] bounds; the author states this overlay "contributed more to the final leaderboard score than almost any modification to the alpha itself" [View evidence](#evidence-solution-hull-4th-yannfb-vol-targeting-01). Mean-variance weight optimization was rejected because the signal count is small and covariance estimation from short financial series introduces error that dominates the theoretical gains. Most engineered features were discarded; survivors were chosen for allocation stability, not standalone returns — "a feature does not need to predict returns to improve a trading strategy" [View evidence](#evidence-solution-hull-4th-yannfb-feature-lesson-01). The author's own backtest summary reports Stage A (vanilla signal) 258.7% total return / 7.7% vol / Sharpe 0.68 / −13.6% max drawdown versus Stage B (competition signal + volatility targeting) 776.9% / 14.3% / 0.66 / −25.8%, against a buy-and-hold benchmark of 215.4% / 19.2% / 0.33 / −63.8% [View evidence](#evidence-solution-hull-4th-yannfb-backtest-01). Technique-taxonomy note for the solution record: the fixed-rule inverse-volatility combination of the primary alpha and the auxiliary signals maps to the listed `blending` technique ("combine predictions using a fixed or fitted rule"; no fitted model is involved), and the volatility-targeting overlay maps to the listed `portfolio-construction` technique (alias `volatility targeting`), while the mean-reversion alpha itself has no listed technique ID and is documented in the record's claims instead.

The 61st-place solution starts from the premise that "in a noisy financial problem, accurately predicting the exact return may be unrealistic" [View evidence](#evidence-solution-hull-61st-nikitas-temporal-features-01). The author selected 14 promising features and expanded them with lags (1, 3, 5, 7, 14, 20 periods) and rolling means/standard deviations (2, 5, 10, 20, 60 periods), producing 224 additional temporal features so each feature's meaning could be read against its own recent history. A single LightGBM regression handled the modeling — CatBoost and XGBoost ensembles were tried and "test scores were consistently lower", which the author reads as Occam's Razor applying to an uncertain problem. Tuning used Optuna against the average Spearman rank correlation across four time-series folds rather than RMSE (RMSE served only early stopping): the model was made to rank strong versus weak opportunities consistently, not to hit point forecasts. The final allocation was restricted to two actions — 0 (risk-free) or 1 (market exposure) — as a form of regularisation that removes leverage calibration and caps the damage of large forecast errors; dynamic allocations between 0 and 2 scored consistently lower on the leaderboard [View evidence](#evidence-solution-hull-61st-nikitas-binary-allocation-01). The author notes the competition was also his first whose leaderboard evolved through monthly batches of genuinely unseen live data, and that strong offline validation "cannot fully reproduce the uncertainty of future deployment" [View evidence](#evidence-solution-hull-61st-nikitas-live-deployment-01).

The Keith Tyser blog solution is a modest-compute deep-learning case. The model is TabM — the ICLR 2025 tabular architecture from Yandex Research that fits k ensemble members into one MLP through weight sharing — configured with d_block 512, n_blocks 6, k = 24 internal members per forward pass and 13 seeds for outer bagging, early stopping with patience 12; "Training took about 10 minutes on GPU for all 13 seeds" [View evidence](#evidence-solution-hull-keithtyser-tabm-model-01). Feature engineering added rolling statistics at 5/10/21/42/63/126-day windows, binary regime indicators (high-vol, up/down-trend, crisis, risk-on) and historical percentiles — the percentile features alone improved WFO Sharpe by 11% because they self-normalize context. The decisive modeling choice was the exposure mapping: a fixed sigmoid treats a +0.0001 prediction identically at 10% and 40% volatility, so the author scaled the sigmoid by vol_ratio = current_vol / median_vol clipped to [0.5, 2.0], compressing bets toward neutral in high volatility and expanding them in calm markets — a 12% WFO Sharpe improvement [View evidence](#evidence-solution-hull-keithtyser-tabm-exposure-01). The ablation table shows where the gains were: val_frac 0.12 → 0.08 (+43%, more training data with early stopping protecting against overfit), percentile features (+11%), vol-adaptive scaling (+12%), multiple rolling windows (+5%), regime indicators (+2%) [View evidence](#evidence-solution-hull-keithtyser-tabm-ablation-01). Final walk-forward results: Sharpe 3.39 across 11 periods (mean metric 1.88, std 0.55, min 1.04, max 2.75), total return +171%, max drawdown −8.2%, up from a starting Sharpe of about 0.5.

## Validation strategy

All three regimes exist because the public leaderboard could not be trusted. The organizers said so directly — the data page states the public test set was a copy of the last 180 train date ids and that training-phase leaderboard scores "are not meaningful", and the Keith Tyser blog quotes the organizers' warning that direct training on the full training set "may overfit, resulting in inflated leaderboard scores" [claim:validation-lesson-01]. The API corroborates the effect empirically: every public row scores 0.000, and the eventual private top four were public-ranked 2246, 2989, 2964 and 3164 [claim:leaderboard-01]. YannFb's validation was walk-forward with almost no hyperparameter optimization — the deterministic pipeline itself was the overfitting defence [View evidence](#evidence-solution-hull-4th-yannfb-validation-01). Nikitas used four-fold time-series cross-validation with chronological folds and Optuna selection on mean Spearman rank correlation across folds, then treated the monthly live-data batches of the forecasting phase as the true external test [View evidence](#evidence-solution-hull-61st-nikitas-rank-tuning-01). Keith's scheme is the most explicitly documented: 756-day training windows, 84-day out-of-sample windows, a 7-day embargo between train and test, rolled forward into 11 non-overlapping periods; the trust criterion was the Sharpe of the per-period competition metric — "A model with mean=2.0 and std=0.5 (Sharpe=4.0) is more trustworthy than a mean=2.5 and std=1.5 (Sharpe=1.67)" — and every experiment was judged by WFO Sharpe, "not by any leaderboard score" [View evidence](#evidence-solution-hull-keithtyser-tabm-wfo-validation-01). No two regimes are directly comparable and none reports a controlled correlation study; the 61st place's own caveat is that offline validation cannot fully reproduce deployment uncertainty.

<figure style="margin: 1.5rem 0;">
  <svg role="img" aria-label="Hull Tactical walk-forward temporal validation diagram with 756-day training window, 7-day embargo gap, and 84-day out-of-sample window stepping forward, contrasted with the non-informative public leaderboard slice copied from the last 180 training date_ids" viewBox="0 0 820 264" style="width:100%;height:auto;display:block;color:currentColor">
    <rect x="8" y="8" width="804" height="248" rx="12" fill="currentColor" fill-opacity="0.03" stroke="currentColor" stroke-opacity="0.16" stroke-width="1" />
    <text x="28" y="36" font-size="14" font-weight="700" fill="currentColor">Walk-forward validation with embargo (Hull Tactical)</text>
    <text x="28" y="54" font-size="11" fill="currentColor" fill-opacity="0.68">Separate train and out-of-sample periods with an embargo gap; ignore the copied public LB slice</text>
    <!-- Period 1 -->
    <text x="28" y="88" font-size="10.5" font-weight="600" fill="currentColor">Period 1</text>
    <rect x="104" y="74" width="248" height="22" rx="4" fill="currentColor" fill-opacity="0.09" stroke="currentColor" stroke-opacity="0.24" stroke-width="1" />
    <text x="228" y="89" font-size="9.5" text-anchor="middle" fill="currentColor">756d train</text>
    <rect x="356" y="74" width="24" height="22" rx="3" fill="none" stroke="currentColor" stroke-opacity="0.52" stroke-width="1" stroke-dasharray="3 2" />
    <text x="368" y="89" font-size="7.5" text-anchor="middle" fill="currentColor" fill-opacity="0.72">7d</text>
    <rect x="384" y="74" width="86" height="22" rx="4" fill="currentColor" fill-opacity="0.30" stroke="currentColor" stroke-opacity="0.58" stroke-width="1.1" />
    <text x="427" y="89" font-size="9.5" text-anchor="middle" font-weight="600" fill="currentColor">84d OOS</text>
    <!-- Period 2 -->
    <text x="28" y="118" font-size="10.5" font-weight="600" fill="currentColor">Period 2</text>
    <rect x="190" y="104" width="248" height="22" rx="4" fill="currentColor" fill-opacity="0.09" stroke="currentColor" stroke-opacity="0.24" stroke-width="1" />
    <text x="314" y="119" font-size="9.5" text-anchor="middle" fill="currentColor">756d train</text>
    <rect x="442" y="104" width="24" height="22" rx="3" fill="none" stroke="currentColor" stroke-opacity="0.52" stroke-width="1" stroke-dasharray="3 2" />
    <text x="454" y="119" font-size="7.5" text-anchor="middle" fill="currentColor" fill-opacity="0.72">7d</text>
    <rect x="470" y="104" width="86" height="22" rx="4" fill="currentColor" fill-opacity="0.30" stroke="currentColor" stroke-opacity="0.58" stroke-width="1.1" />
    <text x="513" y="119" font-size="9.5" text-anchor="middle" font-weight="600" fill="currentColor">84d OOS</text>
    <!-- Period k -->
    <text x="28" y="148" font-size="10.5" font-weight="600" fill="currentColor">Period 11</text>
    <rect x="336" y="134" width="248" height="22" rx="4" fill="currentColor" fill-opacity="0.09" stroke="currentColor" stroke-opacity="0.24" stroke-width="1" />
    <text x="460" y="149" font-size="9.5" text-anchor="middle" fill="currentColor">756d train</text>
    <rect x="588" y="134" width="24" height="22" rx="3" fill="none" stroke="currentColor" stroke-opacity="0.52" stroke-width="1" stroke-dasharray="3 2" />
    <text x="600" y="149" font-size="7.5" text-anchor="middle" fill="currentColor" fill-opacity="0.72">7d</text>
    <rect x="616" y="134" width="86" height="22" rx="4" fill="currentColor" fill-opacity="0.30" stroke="currentColor" stroke-opacity="0.58" stroke-width="1.1" />
    <text x="659" y="149" font-size="9.5" text-anchor="middle" font-weight="600" fill="currentColor">84d OOS</text>
    <rect x="712" y="104" width="80" height="52" rx="6" fill="currentColor" fill-opacity="0.07" stroke="currentColor" stroke-opacity="0.28" stroke-width="1" />
    <text x="752" y="126" font-size="9" font-weight="700" text-anchor="middle" fill="currentColor">Live API</text>
    <text x="752" y="140" font-size="8.5" text-anchor="middle" fill="currentColor" fill-opacity="0.72">private eval</text>
    <!-- Public LB warning strip -->
    <rect x="28" y="172" width="764" height="32" rx="6" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-opacity="0.36" stroke-width="1" stroke-dasharray="5 3" />
    <text x="410" y="192" font-size="10.5" text-anchor="middle" fill="currentColor">Public LB placeholder = copy of last 180 train date_ids — excluded from model selection (displayScore 0.000 in API)</text>
    <!-- Bottom exposure & scoring pipeline -->
    <rect x="28" y="214" width="764" height="30" rx="6" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-opacity="0.20" stroke-width="1" />
    <text x="410" y="233" font-size="10.5" text-anchor="middle" fill="currentColor">Exposure step: pred_return -&gt; vol-scaled position clipped to [0, 2] -&gt; penalized Sharpe on concatenated OOS stream</text>
  </svg>
  <figcaption style="font-size:0.85rem;opacity:0.78;margin-top:0.5rem;">Editorial reference diagram of the documented 756/84/7 walk-forward design (widths illustrative, not to scale). Exact official metric kernel code was not inspected.</figcaption>
</figure>

**Editorial reference pattern (not a reproduction; metric helper approximates author-reported mechanics because the official evaluation kernel body was not inspected):**

```python
import numpy as np


def walk_forward_embargo_splits(n_rows, train_len=756, val_len=84, embargo=7):
    """Generate non-overlapping walk-forward slices separated by an embargo gap."""
    splits = []
    start = 0
    while start + train_len + embargo + val_len <= n_rows:
        tr_end = start + train_len
        va_start = tr_end + embargo
        va_end = va_start + val_len
        assert tr_end < va_start, "Embargo gap must be positive"
        splits.append((np.arange(start, tr_end), np.arange(va_start, va_end)))
        start += val_len
    return splits


def vol_scaled_exposure(pred_returns, rolling_vol, target_vol, scale=1.0, low=0.0, high=2.0):
    """Map predicted returns to volatility-scaled exposures clipped to [low, high]."""
    vol_safe = np.maximum(np.asarray(rolling_vol, dtype=float), 1e-8)
    raw_pos = 1.0 + scale * np.asarray(pred_returns, dtype=float) * (target_vol / vol_safe)
    return np.clip(raw_pos, low, high)


def approx_penalized_sharpe(positions, forward_returns, risk_free_rate, annualize=252.0):
    """Approximate author-reported penalized Sharpe (NOT confirmed official kernel formula)."""
    # assumes author's percentage/scaled return convention; official kernel uninspected
    pos = np.clip(np.asarray(positions, dtype=float), 0.0, 2.0)
    fwd = np.asarray(forward_returns, dtype=float)
    rf = np.asarray(risk_free_rate, dtype=float)
    strat = rf * (1.0 - pos) + pos * fwd
    excess = strat - rf
    strat_vol = strat.std(ddof=1)
    mkt_vol = max(fwd.std(ddof=1), 1e-8)
    if strat_vol <= 1e-12:
        return 0.0
    sharpe = (excess.mean() / strat_vol) * np.sqrt(annualize)
    vol_penalty = 1.0 + max(0.0, (strat_vol / mkt_vol) - 1.2)
    return_gap = max(0.0, fwd.mean() - strat.mean())
    return_penalty = 1.0 + (return_gap ** 2) / 100.0
    return float(min(sharpe / (vol_penalty * return_penalty), 1_000_000.0))
```

## Top-solution comparison

| Rank | Account | Private score | Base recipe | Validation | Decisive lever |
| --- | --- | --- | --- | --- | --- |
| 4 | YannFb (write-up) | 3.347 (GOLD, in the money) | No ML: pre-existing mean-reversion alpha + auxiliary stabilizers, inverse-vol weighting | Walk-forward; no CV, no tuning, no ensembling | Volatility-targeting overlay clipped to [0,2] — "more than almost any alpha modification" |
| 61 | Nikitas Rafael Nikitas (write-up) | 2.565 (SILVER) | Single LightGBM regression, 224 temporal features | 4-fold time-series CV; Optuna on mean Spearman; monthly live batches | Binary {0,1} allocation as regularisation; rank-correlation tuning over RMSE |
| — | Keith Tyser (blog; rank unstated) | not recorded (blog predates final results) | TabM batch-ensemble MLP, 13 outer seeds, ~10 min GPU training | 11-period walk-forward (756/84/7 embargo); Sharpe-of-period-metric as north star | Volatility-adaptive exposure scaling (+12% WFO); percentile features (+11%) |

The three approaches agree on the structural facts — the public leaderboard is noise, the signal is faint, robustness choices dominate — and diverge on whether prediction matters at all: YannFb removed the model entirely, Nikitas kept one small model and constrained its output to two actions, and Tyser trained a deep ensemble but spent his gains on feature normalization and exposure scaling rather than model capacity [claim:lesson-01]. The 100th-, 163rd- and 225th-place write-ups exist (API-confirmed) but were not inspected, and the top three teams published nothing — so this table is a reviewed-account comparison, not a podium comparison [claim:gaps-01].

## Decisive techniques and evidence

Three techniques carry the comparative weight. First, volatility-aware exposure management: YannFb's volatility-targeting overlay (long-window volatility estimate, periodic updates, clip to [0,2]) is reported as contributing more to the final score than almost any alpha modification, and Tyser's vol-ratio-scaled sigmoid (+12% WFO Sharpe) is the same idea expressed as bet sizing — both treat the metric's volatility penalty as the binding constraint rather than a post-hoc filter [View evidence](#evidence-solution-hull-4th-yannfb-vol-targeting-01). Second, output constriction as regularisation: Nikitas's binary {0,1} allocation "avoids treating small differences between uncertain predictions as meaningful, removes the need to calibrate leverage, and limits the impact of large forecasting errors", with dynamic 0-2 allocations consistently scoring lower — the reviewed competition's cleanest documented case of a scoring-metric-driven output decision [View evidence](#evidence-solution-hull-61st-nikitas-binary-allocation-01). Third, self-normalizing temporal context: Tyser's historical-percentile features (+11% WFO Sharpe, "helped more than any other feature addition") and Nikitas's 224 lag/rolling features both re-express raw feature values against their own history, which is the documented response to non-stationarity [View evidence](#evidence-solution-hull-keithtyser-tabm-ablation-01).

Smaller documented effects: YannFb's auxiliary stabilizer signals smooth the sparse alpha's exposure profile (the strongest alpha does not get the largest weight under inverse-vol weighting); Tyser's val_frac reduction from 0.12 to 0.08 gave +43% WFO Sharpe purely from more training data under early stopping; and the Augustin690 repository documents a validation-aggregation detail worth carrying — computing the adjusted Sharpe once over concatenated out-of-sample predictions ("ratio of averages") rather than averaging per-fold Sharpe ratios, because averaging a non-linear metric introduces statistical bias (source-hull-augustin690-code, README-level inspection).

## Unsuccessful approaches

The Keith Tyser blog is the richest source here — a full table of what did not work, each with a WFO Sharpe delta: Huber loss instead of MSE (−50%, reverted immediately); dropping 33 features with negative permutation importance (−30% — "the 'useless' features apparently contained signal"); confidence weighting when the 13 seeds disagreed (no effect — the seeds agreed too closely); regime-based exposure modulation on top of vol-adaptive scaling (−22% — "the vol-adaptive scaling already captured what mattered"); second-order features like momentum acceleration (−21%); tighter vol-ratio bounds [0.7, 1.5] (−4%); and the most instructive failure — the TabM paper's PiecewiseLinearEmbeddings (TabM†), which "consistently outperforms vanilla TabM" on the paper's large static benchmarks but dropped Sharpe 68% here (3.39 → 1.08, one period negative), because bin boundaries computed from ~8,000 rows of regime-shifting financial data do not generalize and the 142×12 embedding parameters overfit [View evidence](#evidence-solution-hull-keithtyser-tabm-embeddings-failure-01). The author's summary pattern: "every attempt to add complexity after vol-adaptive scaling made things worse. The signal is weak. Additional features or logic just inject noise." (full failure table: source-hull-keithtyser-blog, "What Didn't Work".)

Nikitas documents: CatBoost/XGBoost ensembling alongside LightGBM (test scores consistently lower than the single model) and dynamic allocations between 0 and 2 (leaderboard scores consistently lower) [View evidence](#evidence-solution-hull-61st-nikitas-single-model-01). YannFb documents: mean-variance weight optimization (rejected on covariance-estimation grounds before trying), most engineered features (discarded), and ensembling of signal variations (never tried — "retrospectively this would have been a good idea"). The Augustin690 repository's own results — best CV scores around 0.45 (ElasticNet) and 0.42 (GradientBoosting) — document a pipeline that did not approach the leaderboard's 3.x range, an honest negative data point for the simple-regression route under this metric (source-hull-augustin690-code, README-level inspection). These are author-reported summaries; none is a controlled ablation table except Tyser's.

## Compute and reproducibility

This competition's documented compute is modest, and the guide says so against its modest-compute preference. The measured figures: Tyser's TabM training took "about 10 minutes on GPU for all 13 seeds" on ~8,000 rows, with a minutes-scale iteration loop ("Ideas could be tested in minutes. The feedback was immediate and quantitative"); YannFb ran "a handful of complete experiments" over the entire competition; Nikitas trained one LightGBM with an Optuna search; the Augustin690 pipeline is CPU-oriented (polars/scikit-learn/joblib, ~4-5x seed parallelization) [claim:compute-01]. The platform itself enforced modesty: kernel-only submissions with 540-minute CPU and GPU runtime caps [claim:rules-01]. No reviewed account reports a heavy GPU budget, and no reviewed account reports total experimentation cost. The caveat travels with the number: the 10-minute figure covers one author's final 13-seed training on unspecified GPU hardware, and the top three private teams published nothing, so the highest-scoring systems' compute is unknown [claim:compute-01].

Reproducibility is uneven by design of the sources. YannFb's write-up publishes no code or notebook link, and the alpha itself predates the competition with its exact construction deliberately not discussed; reproducibility is limited to the documented portfolio-construction framework. Nikitas's write-up likewise publishes no code link; the pipeline (14 features, 224 temporal expansions, LightGBM, Optuna on Spearman, binary allocation) is described in enough detail to rebuild from the write-up alone. The Keith Tyser blog describes the full configuration (TabM hyperparameters, WFO design, ablation table) but publishes no repository link in the inspected page. The Augustin690 repository is the only actual code artifact among the reviewed sources (README-level inspection; no license recorded, so no reuse permission is established). No code, data, weights or notebooks were downloaded or executed for this record.

## Bounded lesson

Where the target is a non-stationary, low-signal market series and the metric penalizes volatility and underperformance rather than raw error, the documented differentiation is not predictive complexity but robustness engineering. YannFb reached rank 4 with no model at all, by treating the problem as "Portfolio = Alpha + Risk Management" and letting inverse-volatility weighting plus volatility targeting do the work; Nikitas reached rank 61 with one small model and a binary output that refuses to act on uncertain differences; Tyser's ablations show every complexity addition past volatility-adaptive scaling injecting noise into a faint signal. The bounded lesson for a participant: on financial market data, spend the effort on the evaluation harness (walk-forward with embargo, Sharpe-of-period-metric as the trust criterion), on exposure management (volatility targeting, output constriction), and on self-normalizing temporal features — and treat every added model capacity or feature as guilty until its out-of-sample period-wise evidence proves it innocent. The evidence cannot separate a robust procedure from leaderboard variance here: the metric itself is noisy on ~84-day windows, the top teams published nothing, and the blog author — with a 3.39 WFO Sharpe — was still "watching the private LB closely" when he wrote [claim:lesson-01].

## Suggested first experiment

Build the evaluation harness before the model. Take any baseline return forecast — even a constant — and run the documented walk-forward scheme: 756-day training windows, 84-day out-of-sample windows, a 7-day embargo, rolled into ~11 non-overlapping periods, scoring each period with the competition metric and ranking candidates by the Sharpe of the per-period metric values (mean and std, not mean alone) [View evidence](#evidence-solution-hull-keithtyser-tabm-wfo-validation-01). Then test the two documented allocation levers on the same harness: inverse-volatility weighting over a sparse primary signal plus auxiliary stabilizers, and a volatility-targeting overlay clipped to [0,2] (YannFb's Stage A → Stage B jump — total return 258.7% → 776.9% — is the author's own before/after for this change) [View evidence](#evidence-solution-hull-4th-yannfb-backtest-01). Stop criterion: if the volatility-targeting overlay does not improve period-wise metric consistency (higher Sharpe-of-metrics, lower std) in the walk-forward runs, do not add model complexity next — the reviewed accounts say complexity was where the noise entered. This is a design sketch supported by [claim:lesson-01], not a reproduction, and it presumes the competition data access described on the data page.

## Transferable lessons and limits

- On low-signal market series, the documented winners spent their effort on portfolio construction and validation, not on predictive complexity — three independent accounts, one direction.
- The public leaderboard's meaninglessness was structural (test set = copy of the last 180 train ids), not incidental: when a competition's public test overlaps training data, only self-built temporal evaluation is trustworthy; the API's zeroed public rows and the top private teams' public ranks 2246-3164 are the empirical confirmation.
- Volatility-aware exposure management (targeting, vol-ratio scaling) and output constriction (binary {0,1} allocation) are documented levers that work through the metric's penalty structure rather than through prediction accuracy.
- Self-normalizing temporal features (historical percentiles, lags/rolling expansions) are the documented response to non-stationarity; the percentile variant alone reported +11% WFO Sharpe.
- Transfer a paper result only after checking its benchmark regime: the TabM paper's embeddings failed here (−68%) because large-static-dataset benchmarks do not cover small, regime-shifting financial series.
- Averaging a non-linear metric across folds is biased; concatenate out-of-sample predictions and compute once ("ratio of averages") — documented in the Augustin690 repository.
- Modest compute is real here: ~10 minutes of GPU for a 13-seed TabM ensemble, a handful of experiments for the 4th place, one LightGBM for the 61st — but the top three teams' compute is unknown because they published nothing [claim:compute-01].
- Limits: the reviewed set spans ranks 4, 61 and one unranked blog, not a podium; the blog's WFO Sharpe is a different statistic from leaderboard scores and must not be compared to them; the exact official metric formula was not inspected in any official render; and this record says nothing about whether the top three teams' unpublished approaches would change the comparative picture.

## Source limitations

- The overview page render captured only the Description section across two attempts on 2026-12-08 and 2026-12-09 (identical 2,893 bytes); the official Evaluation, Prizes and Timeline sections were not inspected, so the metric's official wording and the timeline dates rest on the API fields and the rules page.
- The metric kernel page (kaggle.com/code/metric/hull-competition-sharpe) rendered as metadata only — title, owner (Kaggle Competition Metrics), publication date 2025-09-19, Apache 2.0, collaborators, 23,269 views — without the notebook body; the penalty formulas are therefore author-reported (Augustin690 README implementation, corroborated qualitatively by the Keith Tyser blog).
- The public leaderboard API rows all carry displayScore 0.000, so no public score could be anchored for any reviewed team; the leaderboard render omits rank 4 (YannFb), which the API supplies and matches at every other rendered rank.
- The farid curated index lists only the 4th-place write-up for this competition, while the leaderboard API confirms 5 write-up-bearing teams; the 100th-, 163rd- and 225th-place accounts remain uninspected leads. The competition's own /writeups index route rendered a 1,419-byte "We can't find that page" shell through the proxy on 2026-12-09.
- The top three private teams (lunalu, FastScramblers, wynzaro) carry no write-up URLs and were not covered; their approaches and compute are unknown.
- The zeus75 portfolio-optimization notebook rendered as metadata only (author Kenshiro75, published 2025-10-24, 1,077 views, 4m12s runtime, Apache 2.0, "Best Score 17.396 V2" displayed); the notebook body was not inspected, and the displayed best score belongs to the meaningless public phase — recorded verbatim, not interpreted.
- The community discussion 608088 ("Stop wasting your time here!", critiquing Sharpe ratios above 3.0 and negative R2 scores in public notebooks) was surfaced by search on 2026-12-09 and not inspected; it remains a lead.
- The Augustin690 repository was inspected at README level (plus repository metadata via the GitHub API); no license is recorded, so no reuse permission is established; its code was not downloaded or executed.
- The Keith Tyser blog is a non-Kaggle source: a personal blog post published 2025-12-16, fetched directly (32,461 bytes). It states no leaderboard rank and predates the final results ("I'll be watching the private LB closely over the next 6 months"); its numbers are the author's walk-forward statistics, not Kaggle scores. It is recorded honestly as such and supplements — it does not replace — the Kaggle-hosted primaries.
- The submission-date pattern (all 5,612 recorded submissions dated 2025-09-02 through 2025-12-15) sits alongside a 2026-06-25 deadline field in the API; the interaction — how the forecasting phase's monthly live-data batches were scored against earlier submissions — is not explained in the inspected sources and stays a question, not a claim.
- Team-count discrepancy: the inventory row (September 2026 snapshot) records 3,293 teams, the leaderboard API returns 3,294 rows including the benchmark team (matching 3,293 real teams), while the API's totalTeams field says 3,677 and the farid index says 3,677; the discrepancy is recorded, not resolved.

## Unresolved questions

- What did the top three teams (lunalu 3.845, FastScramblers 3.842, wynzaro 3.533) actually do — they published no write-ups, and YannFb's write-up closes by saying he looks forward to reading the other write-ups?
- What did the 100th-, 163rd- and 225th-place write-up authors do (API-confirmed URLs, uninspected)?
- What is the official metric formula's exact wording (Evaluation section), including the annualization factor and the 1e6 cap, and does the kernel implementation match the Augustin690 README reproduction?
- How did the forecasting phase's monthly live-data batches interact with the submission window that closed in December 2025, and what role did the 2026-06-25 deadline field play in final scoring?
- Did the 4th-place author's pre-existing alpha qualify or interact with the external-data rules, and would the organizers' Reasonableness Standard have treated it as external data?
- Was discussion 608088's critique (Sharpe ratios above 3.0 "don't exist in real life"; negative R2 in public notebooks) borne out by the private standings, given the top scores of 3.845/3.842/3.533 on live-data batches?
- Did any reviewed or unreviewed team use external data under the rules, and were any prize winners required to deliver code (the winner's obligation) — no prize-winner announcement was inspected?
- What compute did the top three teams actually spend, given the 540-minute kernel caps?

## Sources, gaps, and corrections

Sources registered for this record: the competition API and leaderboard API (direct JSON GETs); the official overview, data, rules and leaderboard page renders; the meta-Kaggle inventory row for id 111543 (manifest sha256 re-verified); the farid curated discovery index (GitHub raw competitions.yml) plus the /writeups route render state; the 4th- and 61st-place write-ups; the Keith Tyser personal blog (non-Kaggle, recorded as such); the Augustin690 team repository (README-level); the metric-kernel page render; and the zeus75 notebook metadata render. All were inspected live during the overnight pass of 2026-12-08 into 2026-12-09 (Europe/Warsaw; r.jina.ai rendering proxy for Kaggle pages at ~12s pacing with retries; direct curl for the Kaggle APIs, keithtyser.com, raw.githubusercontent.com and the GitHub API). Access status, locator notes and dated render states are recorded per source; the two render gaps (overview sections, metric-kernel body) are recorded in the gaps claim.
