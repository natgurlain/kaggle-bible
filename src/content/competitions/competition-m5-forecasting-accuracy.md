---
schema_version: 1
id: competition-m5-forecasting-accuracy
meta_kaggle_id: '18599'
status: published
title: M5 Forecasting – Accuracy
summary: A comparative full guide to two author-reported top-four M5 solutions — a hierarchical LightGBM/N-BEATS ensemble and a partitioned single LightGBM model with a linked reproduction repository — compared on validation, techniques, compute, and code, without inventing comparable scores.
short_summary: "Two top-four M5 forecasting solutions—hierarchical LightGBM/N-BEATS and partitioned LightGBM—compared on validation and code."
learning_card:
  outcome: "Compare simple forecasts across frozen rolling origins and explain why a small mean-absolute-error exercise does not reproduce hierarchical WRMSSE."
  prerequisites:
    - "Understand chronological holdouts, a forecasting horizon and regression error; complete a tabular baseline first."
  actual_data_access:
    instructions: "For actual-data work, obtain authorized sales, calendar and price files; choose a bounded scope before running from the official data page. Sign-in and rule acceptance may be required. Competition data is not bundled."
    url: https://www.kaggle.com/competitions/m5-forecasting-accuracy/data
learning_goals:
  - Distinguish fixed competition windows from rolling forecast origins.
  - Compare hierarchy streams and store/week partitions as hypotheses.
  - Measure a seasonal baseline before adding model or hierarchy complexity.
  - Compare hierarchical reconciliation and partitioned single-model designs without treating their reports as a shared benchmark.
reviewed_by: review-m5 subagent qwen4-35b-a3b (policy-named Claude Sonnet unavailable)
reviewed_at: '2026-12-05'
kaggle_bible_completeness_level: 3
kaggle_bible_completeness_label: full-guide
editorial_status: published
slug: m5-forecasting-accuracy
kaggle_slug: m5-forecasting-accuracy
competition_url: https://www.kaggle.com/competitions/m5-forecasting-accuracy
end_date: '2020-06-30'
coverage: reviewed
modalities:
  - tabular
tasks:
  - forecasting
dataset_characteristics:
  - temporal
  - hierarchical
  - grouped-entities
metrics:
  - id: wrmsse
    name: Weighted Root Mean Squared Scaled Error
    direction: minimize
    aggregation: Kaggle's weighted error across the sales hierarchy
    source_id: source-m5-official-guide
solution_ids:
  - solution-m5-2nd
  - solution-m5-4th
practice_ids:
  - practice-validation-checks
  - practice-compute-planning
source_ids:
  - source-m5-official
  - source-m5-official-guide
  - source-m5-data
  - source-m5-rules
  - source-m5-leaderboard
  - source-m5-2nd
  - source-m5-4th
  - source-m5-4th-code
claims:
  - id: task-01
    statement: M5 Forecasting – Accuracy asked participants to forecast daily unit sales for Walmart products over the next 28 days and scored forecasts with WRMSSE.
    kind: source-reported
    evidence:
      - source_id: source-m5-official
        locator: Overview; competition description
        support_summary: Kaggle describes the 28-day daily retail sales forecast.
      - source_id: source-m5-official-guide
        locator: Evaluation → Point forecasts, printed p. 6 (WRMSSE formula); Evaluation → Weighting, printed pp. 8–9 (hierarchy weighting example)
        support_summary: The official guide says participating methods are ranked using Weighted RMSSE (WRMSSE), explains weighting across the hierarchy, and states lower WRMSSE is better.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: This is the historical Kaggle Accuracy competition, not the companion Uncertainty task.
    limitations: It does not establish a solution's validation recipe or reproducibility.
  - id: closed-01
    statement: The official competition closed on 2020-06-30 and its leaderboard is complete.
    kind: source-reported
    evidence:
      - source_id: source-m5-leaderboard
        locator: Leaderboard completion status
        support_summary: The source audit records the completed Kaggle leaderboard.
      - source_id: source-m5-official
        locator: Overview; close date
        support_summary: The official overview lists 2020-06-30 as the close date.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: These refer to the official competition lifecycle.
    limitations: A completed historical leaderboard is not a future-time generalization test.
  - id: horizon-01
    statement: Kaggle's submission description distinguishes the public validation horizon d_1914–d_1941 from the private evaluation horizon d_1942–d_1969.
    kind: source-reported
    evidence:
      - source_id: source-m5-official
        locator: Submission File; validation and evaluation rows
        support_summary: The official page labels the two forecast windows and explains the validation labels correspond to the public leaderboard while evaluation labels correspond to the private leaderboard.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: These are the competition's historical 28-day scoring windows.
    limitations: They are not repeated future-time origins and do not alone validate operational forecasts.
  - id: data-structure-01
    statement: Kaggle's Data tab lists daily product-store sales history, calendar and price files, and separate validation and evaluation sales files for the two 28-day periods.
    kind: source-reported
    evidence:
      - source_id: source-m5-data
        locator: Dataset Description; Files
        support_summary: The Data tab describes the two 28-day forecast periods and lists calendar.csv, sales_train_validation.csv, sales_train_evaluation.csv, sell_prices.csv, and sample_submission.csv.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: This describes the files and task framing on the historical Kaggle Data tab.
    limitations: The files were not downloaded or independently analyzed for this full guide.
  - id: rules-data-01
    statement: The M5 rules limited Competition Data to non-commercial use and allowed external data only if it was free to all participants and posted to the official competition forum before the entry deadline.
    kind: source-reported
    evidence:
      - source_id: source-m5-rules
        locator: Competition Data; Data Access and Use; External Data
        support_summary: The rules state non-commercial use terms and require eligible external data to be available to all participants at no cost and posted to the official forum before the deadline.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: These are the historical M5 competition rules.
    limitations: This does not establish licensing or access terms for data redistributed outside the competition.
  - id: rules-participation-01
    statement: The rules capped teams at five members, allowed five daily submissions, and one final submission for judging.
    kind: source-reported
    evidence:
      - source_id: source-m5-rules
        locator: Rules summary; Team Limits; Submission Limits
        support_summary: The official rules summary states the team-size and submission limits.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: These limits apply to the historical competition.
    limitations: This does not summarize every eligibility condition or deadline in the linked rules.
  - id: rules-amlt-01
    statement: M5's specific rules permitted automated machine-learning tools subject to license and competition-rule obligations, including the stated winner-license requirements.
    kind: source-reported
    evidence:
      - source_id: source-m5-rules
        locator: Competition-Specific Rules; Winner License; Automated Machine Learning Tools
        support_summary: The specific terms allow AMLT use while retaining license and winner obligations for a qualifying submission.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: This summarizes the historical M5-specific terms.
    limitations: It is not legal advice or a conclusion about any particular tool's license.
  - id: approach-2nd-01
    statement: "Matthias describes separate hierarchy-level modeling streams: N-BEATS for the top five levels and multiple bottom-level LightGBM forecasts aligned and ensembled with them."
    kind: source-reported
    evidence:
      - source_id: source-m5-2nd
        locator: 2. The starting point; 3. The bottom level lgb model; 5. Aligning with an independent top-level prediction
        support_summary: The author describes top-level N-BEATS forecasts, fifteen bottom-level LightGBM variants, alignment, and a final ensemble.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: This is the participant's report of the M5 Accuracy solution.
    limitations: The write-up does not provide a complete validation recipe, resource profile, or isolated estimate for each stream.
  - id: rank-2nd-01
    statement: The Kaggle write-up displays a second-place label; this full guide preserves it as author-reported.
    kind: source-reported
    evidence:
      - source_id: source-m5-2nd
        locator: Write-up title and placement label
        support_summary: The participant write-up is labeled second place.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: This records the label displayed on the write-up.
    limitations: The source audit did not independently match the author to the final leaderboard row.
  - id: approach-4th-01
    statement: monsaraida describes one LightGBM model with a Tweedie objective, partitioned by store and forecast week across the 28-day horizon.
    kind: source-reported
    evidence:
      - source_id: source-m5-4th
        locator: Solution; model split
        support_summary: The author lists a single LightGBM/Tweedie model and separate store/week partitions for four successive seven-day blocks.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: This describes the participant's reported Accuracy entry.
    limitations: No numeric validation score or isolated comparison is reported in the inspected source.
  - id: validation-4th-01
    statement: The fourth-place write-up lists five dated holdout windows, reports that scores varied significantly over time, and says the author could not establish a proper validation; it also says no post-processing, recursive features, or large compute were used, without quantifying resources.
    kind: source-reported
    evidence:
      - source_id: source-m5-4th
        locator: Validation; strategy commentary
        support_summary: The author lists five windows, describes validation scores varying significantly and the inability to establish a proper setup, and notes selected design choices.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: These are statements in the author's retrospective account.
    limitations: These windows do not establish stable validation or comparable performance. “Not too much” compute is qualitative; it is not a runtime, hardware, or cost measurement.
  - id: rank-4th-01
    statement: The Kaggle write-up displays a fourth-place label; this full guide preserves it as author-reported.
    kind: source-reported
    evidence:
      - source_id: source-m5-4th
        locator: Write-up title and placement label
        support_summary: The participant write-up is labeled fourth place.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: This records the label displayed on the write-up.
    limitations: The source audit did not independently match the author to the final leaderboard row.
  - id: metric-priority-01
    statement: The fourth-place author says they did not optimize for official WRMSSE, which they considered not always reasonable for practical use, and chose not to build a custom loss.
    kind: source-reported
    evidence:
      - source_id: source-m5-4th
        locator: Strategy commentary; Trust CV but Not care about official evaluation metrics (WRMSSE)
        support_summary: The author says they trusted CV rather than the organizer's WRMSSE metric, described that metric as not always reasonable in practice, and did not make a custom loss.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: This is the author's rationale for the described solution, not a general metric recommendation.
    limitations: The author-reported fourth-place label is not evidence that the system was tuned to optimize WRMSSE or that it transfers to other objectives.
  - id: failed-reconciliation-01
    statement: Matthias reports an unsuccessful MinT/OLS/WLS reconciliation attempt involving an overnight run on a rented 128 GB AWS instance.
    kind: source-reported
    evidence:
      - source_id: source-m5-2nd
        locator: 6. What did not work
        support_summary: The author describes abandoning a reconciliation experiment after an overnight run on a rented 128 GB AWS instance.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: This is a report about one exploratory reconciliation attempt.
    limitations: Exact hours and final-pipeline compute are not reported; this does not establish a universal hardware requirement.
  - id: lesson-01
    statement: The two reports suggest contrasting ways to handle hierarchy and validation, but the evidence does not show which approach is better on a shared split or budget.
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - solution-m5-2nd#approach-01
      - solution-m5-4th#approach-01
      - solution-m5-4th#validation-01
    reproduction_ids: []
    conditions: Compare them only after defining an identical forecast origin, horizon, hierarchy aggregation, and WRMSSE implementation.
    limitations: The source set contains participant descriptions rather than a common rerun or comparable numeric validation results.
  - id: experiment-01
    statement: A bounded first experiment is to establish a simple weekly seasonal baseline on several rolling 28-day origins before testing one store/week LightGBM partition or a separate hierarchy-level forecast.
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - solution-m5-4th#validation-01
      - solution-m5-4th#approach-01
      - solution-m5-2nd#approach-01
    reproduction_ids: []
    conditions: Use the official WRMSSE definition and only features available at each origin; report each origin and hierarchy-aware metric calculation separately.
    limitations: This is a proposed study design, not an experiment performed by either team; no runtime, hardware, or expected score is known.
  - id: gaps-01
    statement: Neither inspected write-up supplies a shared numeric validation result, complete final-pipeline resource profile, or reproducible code-and-data receipt in these records.
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - solution-m5-2nd#approach-01
      - solution-m5-4th#validation-01
      - solution-m5-2nd#failed-reconciliation-01
    reproduction_ids: []
    conditions: These describe the source material and records reviewed for this full guide.
    limitations: Missing details here do not imply the authors never published them elsewhere or that their systems were ineffective.
  - id: data-files-02
    statement: The re-inspected Data tab lists five files totaling 450.47 MB — calendar.csv (dates on which products are sold), sales_train_validation.csv (historical daily unit sales per product and store, d_1–d_1913), sales_train_evaluation.csv (sales d_1–d_1941, whose d_1914–d_1941 labels are used for the Public leaderboard), sell_prices.csv (price per product, store, and date), and sample_submission.csv (submission format) — and lists no weights file.
    kind: source-reported
    evidence:
      - source_id: source-m5-data
        locator: Files list and Data Explorer re-inspected 2026-12-05
        support_summary: The Data tab lists the five files with the column ranges above, describes the evaluation file's labels as used for the Public leaderboard, and reports 5 files totaling 450.47 MB.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Re-inspected 2026-12-05 through a rendering proxy; the dataset files were not downloaded or analyzed.
    limitations: The Data tab wording does not define the private split; the public/private window semantics come from claim horizon-01, and the weighting structure comes from claim weights-01.
  - id: weights-01
    statement: The official competitors guide states that participating methods are ranked using WRMSSE and illustrates hierarchy weighting across the sales hierarchy (printed pp. 8–9), so a WRMSSE recomputation must aggregate forecasts through the hierarchy with the competition's weighting structure rather than average per-series errors.
    kind: source-reported
    evidence:
      - source_id: source-m5-official-guide
        locator: Evaluation → Weighting, printed pp. 8–9
        support_summary: The guide's weighting section illustrates how bottom-level errors are weighted across the hierarchy to produce the WRMSSE used for ranking.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Official guide PDF inspected 2026-09-23; the weighting example is illustrative of the aggregation structure.
    limitations: The exact competition weights are not listed on the re-inspected Data tab, and no solution record in this guide reports recomputing WRMSSE under official weights.
  - id: comparison-basis-01
    statement: The two reports are structurally comparable — both are author-reported top-four placements on the same hierarchical 28-day task, both centered on LightGBM — but not numerically comparable, since neither reports a WRMSSE score for its own solution, the fourth-place author confirmed using WRMSSE and RMSE for CV evaluation without publishing values, and the second-place author references only a 0.75 baseline benchmark. Both placement labels remain author-reported.
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - solution-m5-2nd#baseline-benchmark-01
      - solution-m5-2nd#rank-01
      - solution-m5-4th#validation-01
      - solution-m5-4th#metric-eval-detail-01
      - solution-m5-4th#rank-01
    reproduction_ids: []
    conditions: Applies when comparing the two re-inspected reports (2026-12-05).
    limitations: The absence of reported scores is a property of the sources, not evidence that the authors did not measure scores; rank labels were not matched to official final-leaderboard rows.
  - id: validation-asymmetry-01
    statement: The validation accounts are asymmetric. The fourth-place report supplies a confirmed expanding-window protocol — train d_1 through d_1577, d_1829, d_1857, d_1885, or d_1913 and predict the following 28 days, averaging per-fold WRMSSE errors, with the final submission training on d_1–d_1941 to predict d_1942–d_1969 — but reports unstable scores and publishes no values, and its fifth window d_1914–d_1941 coincides with the public leaderboard horizon named in the official overview. The second-place report names no windows or scores and selected among bottom-level variants by the sign flip of the mean error between the N-BEATS top-level stream and the aggregated bottom-level stream. Neither recipe can be reused as a shared validation benchmark.
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - solution-m5-4th#validation-01
      - solution-m5-4th#validation-fold-detail-01
      - solution-m5-2nd#alignment-selection-01
      - competition-m5-forecasting-accuracy#horizon-01
    reproduction_ids: []
    conditions: Editorial comparison of the two re-inspected reports; the public-window coincidence is inferred from the official horizon claim, not stated by the author.
    limitations: This does not establish which validation was more predictive of the private leaderboard; no numeric scores exist in either report.
  - id: unsuccessful-01
    statement: Documented unsuccessful attempts are the second-place author's failed MinT/OLS/WLS reconciliation (with an overnight run on a rented 128 GB AWS instance and suspected residual-computation errors) and early DeepAR exploration, and the fourth-place author's abandoned day-by-day model design (28 days by 10 stores, 280 models) replaced by 40 weekly models as too slow without a substantial accuracy improvement. None is a controlled ablation.
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - solution-m5-2nd#failed-reconciliation-01
      - solution-m5-2nd#deepar-01
      - solution-m5-4th#unsuccessful-daily-01
    reproduction_ids: []
    conditions: Summarizes attempts documented in the re-inspected sources; none was measured on a shared split.
    limitations: The reports give no numeric runtime or accuracy for the failed attempts beyond the second-place author's 128 GB instance remark.
  - id: compute-asymmetry-01
    statement: Compute states are asymmetric — the fourth-place author reports about 15 hours per holdout set on an 8-core/32GB machine with 10% item sampling, and the repository README lists an AWS EC2 m5.2xlarge (8 vCPUs, 16 GB) reproduction server, while the second-place report mentions only the 128 GB instance rented for the failed reconciliation attempt. Neither author reports total experimentation cost or final-pipeline hardware, and the two fourth-place memory figures (32 GB versus 16 GB) differ and are recorded without reconciliation.
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - solution-m5-4th#resource-01
      - solution-m5-4th#repro-server-01
      - solution-m5-2nd#failed-reconciliation-01
    reproduction_ids: []
    conditions: Editorial aggregation of source-reported resource statements re-inspected 2026-12-05.
    limitations: None of these figures is a measurement by this project; hardware generation, GPU presence, and total cost remain unknown for both systems.
  - id: code-status-01
    statement: Code availability is asymmetric — the fourth-place author linked a reproduction repository whose README documents folds, horizons, sampling, and the 40-model layout (inspected as documentation, not executed), while no author code link appears in the re-inspected second-place write-up, which credits community kernels instead.
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - solution-m5-4th#code-availability-01
      - solution-m5-2nd#approach-01
    reproduction_ids: []
    conditions: Based on the 2026-12-05 re-inspection of both write-ups and the fourth-place repository.
    limitations: Absence of a code link in a write-up does not establish that no code exists elsewhere; the fourth-place code was not executed, so no reproduction receipt exists.
  - id: transfer-01
    statement: The comparative lesson is that hierarchy handling was the main axis of divergence — the second-place system aligned a bottom-up LightGBM stream with a top-level N-BEATS stream while its explicit reconciliation attempts failed, and the fourth-place system sidestepped hierarchy modeling with store/week partitioning. For a new hierarchical, intermittent-demand problem with a fixed evaluation window, the transferable hypotheses are to test a partitioned single-model design as a compute/memory strategy before ensembling and to test bottom-up/top-down alignment as a level-correction mechanism; the no-recursive-features choice is a practicality judgment about error accumulation, not a measured ablation.
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - solution-m5-2nd#alignment-selection-01
      - solution-m5-2nd#failed-reconciliation-01
      - solution-m5-4th#model-structure-01
      - solution-m5-4th#metric-priority-01
    reproduction_ids: []
    conditions: Planning hypotheses derived from two historical reports; not measured results.
    limitations: Single-competition evidence with no shared split; neither report establishes causal gains for the transferred ideas.
  - id: gaps-02
    statement: Remaining gaps after the 2026-12-05 re-inspection — no WRMSSE value is reported for either author's own solution; the fourth-place author confirmed a validation protocol but published no per-fold values; the second-place report has no validation recipe, no code link, and no final-pipeline compute; the two fourth-place resource reports disagree on memory (32 GB in the comment thread versus 16 GB in the README); and neither author was matched to an official final-leaderboard row.
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - solution-m5-4th#validation-fold-detail-01
      - solution-m5-4th#resource-01
      - solution-m5-4th#repro-server-01
      - solution-m5-2nd#baseline-benchmark-01
    reproduction_ids: []
    conditions: Records what the re-inspection did not fill; applies to the current source set.
    limitations: The author's comment-thread reply saying they would check CV values later does not appear to have been followed by a posted value in the retrieved thread.
---

# M5 Forecasting – Accuracy

This Level 3 full guide is for readers comparing documented approaches to hierarchical retail forecasting. Kaggle's Accuracy task asked for daily Walmart product sales forecasts over a 28-day horizon and used WRMSSE; the competition closed in 2020. [claim:task-01] [claim:closed-01]

## At a glance

The two linked reports describe different design choices: one aligns bottom-level LightGBM forecasts with a top-level N-BEATS stream; the other uses a single store/week-partitioned LightGBM model and several dated holdouts. [claim:approach-2nd-01] [claim:approach-4th-01] Neither record contains comparable numeric validation results or measured final-pipeline compute. [claim:gaps-01]

**Decision summary.** Both reports point to the same first-experiment conclusion — measure a simple baseline on frozen expanding-window folds before adding complexity — but they disagree on how to handle the hierarchy. The second-place system aligned bottom-up LightGBM forecasts with a top-level N-BEATS stream; the fourth-place system sidestepped hierarchy modeling with store/week partitioning, and reconciliation attempts (documented in the second-place report) failed. Neither report publishes a WRMSSE score for its own solution, so no score comparison is possible; the fourth-place report additionally supplies a confirmed validation protocol, per-holdout compute figures, and a linked reproduction repository, while the second-place report supplies none of these. [claim:comparison-basis-01] [claim:validation-asymmetry-01]

**Coverage:** Level 3 / Full guide. The official overview, data description, rules page, and two independently authored solution write-ups are registered. Rank labels on both write-ups remain author-reported; neither system has been reproduced. This compares reported methods and validation limitations, not results from a shared benchmark. Both write-ups and the official Data tab were re-inspected on 2026-12-05 through a rendering proxy, and the fourth-place author's reproduction repository was registered as a source (inspected as documentation, not executed); the re-inspection added the confirmed fold protocol, per-holdout compute, the abandoned day-by-day design, and the exact Data-tab file ranges, and it did not change the level, status, or review fields.

## Problem, data, and evaluation

The task was to forecast daily unit sales of Walmart products for the next 28 days. The competition used Weighted Root Mean Squared Scaled Error (WRMSSE), which is minimized and weights error across the sales hierarchy. [claim:task-01] The official Data tab lists daily item/store sales, calendar and price files, and separate validation/evaluation sales files; the overview distinguishes public validation days d_1914–d_1941 from private evaluation days d_1942–d_1969. [claim:data-structure-01] [claim:horizon-01] These fixed windows are not repeated rolling-origin validation.

Re-inspection of the official Data tab on 2026-12-05 confirms the file list and adds exact ranges: calendar.csv covers the dates on which products are sold; sales_train_validation.csv holds historical daily unit sales per product and store for d_1–d_1913; sales_train_evaluation.csv holds sales for d_1–d_1941, with its d_1914–d_1941 labels used for the Public leaderboard; sell_prices.csv holds prices per product, store, and date; and sample_submission.csv defines the submission format. The tab lists five files totaling 450.47 MB and no weights file. [claim:data-files-02]

WRMSSE is a hierarchy-weighted metric: the official competitors guide's weighting section (printed pp. 8–9) illustrates how bottom-level errors are weighted across the sales hierarchy to produce the WRMSSE used for ranking. Any validation recomputation of WRMSSE must therefore aggregate forecasts through the store/product hierarchy with the competition's weighting structure rather than average per-series errors, and the calendar file supplies the date and SNAP structure that hierarchical aggregation depends on. The exact weights are not listed on the re-inspected Data tab, so this guide does not reproduce the weighting numerically. [claim:weights-01]

## Rules and participation

The historical rules limited Competition Data to non-commercial use. External data had to be available to every participant at no cost and posted to the competition forum before the entry deadline. [claim:rules-data-01] Teams were capped at five, with five daily submissions and one final submission for judging; M5 also permitted AMLT subject to the stated license and winner obligations. [claim:rules-participation-01] [claim:rules-amlt-01] These are historical contest terms, not current legal advice; consult the linked rules for the complete text.

## Approaches

Matthias describes two modeling streams: N-BEATS for the top five hierarchy levels and multiple bottom-level LightGBM variants, followed by alignment and ensembling. [claim:approach-2nd-01] The inspected report does not give a full validation recipe, numeric score, or resource profile. Its second-place label is retained as author-reported. [claim:rank-2nd-01]

monsaraida describes a single LightGBM model with a Tweedie objective, partitioned by store and by four consecutive seven-day forecast blocks. [claim:approach-4th-01] The report lists five dated holdout windows and says it avoided post-processing and recursive features, but gives no numeric validation results or measured hardware/runtime. [claim:validation-4th-01] The author also says they did not optimize for official WRMSSE, preferring a practical solution and no metric-specific custom loss; the fourth-place label remains author-reported and does not show the approach was tuned for WRMSSE. [claim:metric-priority-01] [claim:rank-4th-01]

The re-inspected write-ups fill in design detail. The second-place bottom-level LightGBM models were trained per store with learning rate 0.2 and 3600 iterations, deliberately using no historic sales features (no rollings, lags, or last-buy) and learning a purchase "probability" from external drivers such as price, date-time, and SNAP. [View the bottom-model claim](#evidence-solution-m5-2nd-bottom-model-01) Because those models carry no trend or seasonality, the author shifted predicted levels with a forum-sourced custom asymmetric loss whose multiplier overshoots or undershoots, and believed the loss approach beat post-hoc shifting without comparing the two. [View the custom-loss claim](#evidence-solution-m5-2nd-custom-loss-01) The author trained 15 bottom-level variants with different loss multipliers, aligned them with N-BEATS predictions for the top five hierarchy levels, selected the best fit where the mean error between the two streams flipped sign, and combined that solution with the two above and two below it into a five-variant ensemble before a final level-1 alignment. [View the alignment claim](#evidence-solution-m5-2nd-alignment-selection-01)

The fourth-place design is documented down to the model count: 40 LightGBM models (10 stores by 4 weekly horizons), each week model using different lags (week 1 lags start at 7, 8, 9; week 4 lags start at 28, 29, 30), time-series features limited to lags and rolling mean/std with different window sizes, training split by store, and item-level prediction. [View the structure claim](#evidence-solution-m5-4th-model-structure-01) The author used WRMSSE (and RMSE) for evaluation without actively trying to improve those metrics. [View the metric claim](#evidence-solution-m5-4th-metric-eval-detail-01)

## Validation strategy

The fourth-place report lists windows d_1578–d_1605, d_1830–d_1857, d_1858–d_1885, d_1886–d_1913, and d_1914–d_1941. It also says validation varied over time and that the author could not establish one proper setup. [claim:validation-4th-01] The second-place report describes validation context for selecting and aligning streams but does not provide a complete split recipe or numeric result in the inspected sections. [claim:approach-2nd-01]

The fourth-place protocol behind those windows was confirmed in the comment thread: each fold trains from d_1 through a cutoff (d_1577, d_1829, d_1857, d_1885, or d_1913) and predicts the following 28 days, averaging per-fold WRMSSE errors, with no early stopping, and the final submission trained on d_1–d_1941 to predict d_1942–d_1969. [View the fold-protocol claim](#evidence-solution-m5-4th-validation-fold-detail-01) The same folds appear in the reproduction repository as fold_id values (the last training day) with weekly prediction horizons 7, 14, 21, and 28. Note that the fifth validation window d_1914–d_1941 coincides with the public leaderboard horizon named in the official overview, so fold-5 results are not independent of the public split, and the author published no per-fold or aggregate WRMSSE values. [claim:validation-asymmetry-01]

The second-place report names no windows or scores; its selection mechanism was a sign flip of the mean error between the N-BEATS top-level stream and the aggregated bottom-level stream when choosing among 15 bottom-level variants. [claim:validation-asymmetry-01] [View the alignment claim](#evidence-solution-m5-2nd-alignment-selection-01)

Because WRMSSE aggregates through the hierarchy with official weights, any reader validation must decide up front whether it scores bottom-level series or hierarchy-aggregated forecasts; the two reports do not make this choice explicit, and per-series error averaging is not the official metric. [claim:weights-01] The calendar structure (SNAP events, weekday, date features) is shared input to both designs. [claim:data-files-02]

These reports do not support a numeric head-to-head comparison. A later reproduction would need identical forecast origins, a fixed 28-day horizon, the same hierarchy roll-up, and the official WRMSSE calculation before scores could be compared. [claim:lesson-01]

<figure style="margin: 1.5rem 0;">
  <svg role="img" aria-label="M5 expanding-window rolling-origin timeline showing the five documented 28-day holdout cutoffs d_1577 through d_1913, the final training window d_1 to d_1941 for private horizon d_1942 to d_1969, and the direct lag boundary shift greater than or equal to horizon h" viewBox="0 0 820 272" style="width:100%;height:auto;display:block;color:currentColor">
    <rect x="8" y="8" width="804" height="256" rx="12" fill="currentColor" fill-opacity="0.03" stroke="currentColor" stroke-opacity="0.16" stroke-width="1" />
    <text x="28" y="36" font-size="14" font-weight="700" fill="currentColor">M5 expanding-window origins &amp; lag-shift boundary</text>
    <text x="28" y="54" font-size="11" fill="currentColor" fill-opacity="0.68">Documented 4th-place 28-day holdouts alongside public (d_1914–d_1941) and private (d_1942–d_1969) horizons</text>
    <!-- Fold bars -->
    <text x="28" y="88" font-size="10.5" font-weight="600" fill="currentColor">Fold 1</text>
    <rect x="108" y="74" width="230" height="20" rx="4" fill="currentColor" fill-opacity="0.10" stroke="currentColor" stroke-opacity="0.25" stroke-width="1" />
    <text x="223" y="88" font-size="9.5" text-anchor="middle" fill="currentColor">train d_1–d_1577</text>
    <rect x="342" y="74" width="60" height="20" rx="4" fill="currentColor" fill-opacity="0.30" stroke="currentColor" stroke-opacity="0.55" stroke-width="1" />
    <text x="372" y="88" font-size="8.5" text-anchor="middle" fill="currentColor">d_1578+</text>
    <text x="28" y="116" font-size="10.5" font-weight="600" fill="currentColor">Fold 2–4</text>
    <rect x="108" y="102" width="400" height="20" rx="4" fill="currentColor" fill-opacity="0.10" stroke="currentColor" stroke-opacity="0.25" stroke-width="1" />
    <text x="308" y="116" font-size="9.5" text-anchor="middle" fill="currentColor">expanding cutoffs d_1829, d_1857, d_1885</text>
    <rect x="512" y="102" width="60" height="20" rx="4" fill="currentColor" fill-opacity="0.30" stroke="currentColor" stroke-opacity="0.55" stroke-width="1" />
    <text x="542" y="116" font-size="8.5" text-anchor="middle" fill="currentColor">28d val</text>
    <text x="28" y="144" font-size="10.5" font-weight="600" fill="currentColor">Fold 5</text>
    <rect x="108" y="130" width="470" height="20" rx="4" fill="currentColor" fill-opacity="0.10" stroke="currentColor" stroke-opacity="0.25" stroke-width="1" />
    <text x="343" y="144" font-size="9.5" text-anchor="middle" fill="currentColor">train d_1–d_1913</text>
    <rect x="582" y="130" width="84" height="20" rx="4" fill="currentColor" fill-opacity="0.26" stroke="currentColor" stroke-opacity="0.58" stroke-width="1.2" stroke-dasharray="3 2" />
    <text x="624" y="144" font-size="8.5" text-anchor="middle" font-weight="600" fill="currentColor">Public 28d</text>
    <text x="28" y="172" font-size="10.5" font-weight="600" fill="currentColor">Final</text>
    <rect x="108" y="158" width="558" height="20" rx="4" fill="currentColor" fill-opacity="0.10" stroke="currentColor" stroke-opacity="0.25" stroke-width="1" />
    <text x="387" y="172" font-size="9.5" text-anchor="middle" fill="currentColor">train d_1–d_1941 (evaluation file)</text>
    <rect x="670" y="158" width="120" height="20" rx="4" fill="currentColor" fill-opacity="0.34" stroke="currentColor" stroke-opacity="0.65" stroke-width="1.2" />
    <text x="730" y="172" font-size="8.5" text-anchor="middle" font-weight="700" fill="currentColor">Private d_1942–1969</text>
    <!-- Lag shift rule box -->
    <rect x="28" y="196" width="764" height="50" rx="8" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-opacity="0.28" stroke-width="1" />
    <text x="410" y="216" font-size="11" font-weight="700" text-anchor="middle" fill="currentColor">Direct-horizon lag boundary (no recursive leakage)</text>
    <text x="410" y="234" font-size="10" text-anchor="middle" fill="currentColor" fill-opacity="0.78">Week 1 block (h=7): lags &gt;= 7d  |  Week 2 (h=14): lags &gt;= 14d  |  Week 3 (h=21): lags &gt;= 21d  |  Week 4 (h=28): lags &gt;= 28d</text>
  </svg>
  <figcaption style="font-size:0.85rem;opacity:0.78;margin-top:0.5rem;">Editorial reference diagram combining the documented 4th-place expanding cutoffs with the official public/private 28-day horizons (bar widths illustrative, not to scale).</figcaption>
</figure>

**Editorial reference pattern (not a competition reproduction):**

```python
import pandas as pd


def build_direct_lag_features(df, id_col, day_col, target_col, horizon_days, lags, roll_windows):
    """Create horizon-safe lags and rolling stats ensuring shift >= horizon_days.

    Assumes a dense 1-row-per-day grid per series; reindex missing dates before calling.
    """
    if horizon_days <= 0:
        raise ValueError(f"horizon_days must be positive, got {horizon_days}")
    if not lags:
        raise ValueError("lags must be non-empty")
    if min(lags) < horizon_days:
        raise ValueError(f"Lag {min(lags)} leaks future data for horizon={horizon_days}")

    out = df.sort_values([id_col, day_col]).copy()
    grp = out.groupby(id_col, sort=False)[target_col]

    for lag in lags:
        out[f"lag_{lag}"] = grp.shift(lag)
    # Shift by horizon_days BEFORE rolling so no validation-window sales enter the mean.
    shifted = grp.shift(horizon_days)
    id_keys = out[id_col].to_numpy()
    for win in roll_windows:
        out[f"roll_mean_{win}_h{horizon_days}"] = (
            shifted.groupby(id_keys, sort=False)
            .transform(lambda s: s.rolling(win, min_periods=1).mean())
        )
    return out


def expanding_cutoff_splits(df, day_col, cutoffs=(1577, 1829, 1857, 1885, 1913), horizon=28):
    """Yield expanding-window (train_mask, val_mask) pairs matching 28-day blocks."""
    days = df[day_col]
    for cutoff in cutoffs:
        tr = days <= cutoff
        va = (days > cutoff) & (days <= cutoff + horizon)
        assert tr.any() and va.any(), f"Empty window at cutoff={cutoff}"
        assert days[tr].max() <= cutoff < days[va].min()
        yield cutoff, tr, va
```

## Top-solution comparison

Compare the documented architecture and validation choices below. Neither report supplies comparable numeric validation results or measured final-system resources.

| Dimension | [Second place](#solution-solution-m5-2nd-title) (author-reported) | [Fourth place](#solution-solution-m5-4th-title) (author-reported) |
| --- | --- | --- |
| Architecture | Bottom-level per-store LightGBM variants (15 loss multipliers) + N-BEATS top-five-level stream, aligned and ensembled | Single LightGBM (Tweedie), 40 store × week models |
| Hierarchy handling | Explicit: bottom-up forecasts aligned with top-level N-BEATS | Avoided: store/week partitioning, no reconciliation |
| Validation | No complete recipe; variant selection by mean-error sign flip; no numbers | Five expanding-window holdouts (author-confirmed); final d_1–d_1941 → d_1942–d_1969; scores varied; no numbers |
| Reported WRMSSE | None (0.75 baseline benchmark remark only) | None (WRMSSE/RMSE used for CV without published values) |
| Compute | 128 GB AWS overnight run for the failed reconciliation only; final pipeline unknown | About 15 h per holdout on 8-core/32GB with 10% sampling (comment); README server m5.2xlarge, 8 vCPUs/16 GB |
| Code | No author code link in the write-up; community kernels credited | Author repository linked (folds, horizons, sampling, 40-model layout); community copy referenced |
| Unsuccessful attempts | MinT/OLS/WLS reconciliation; early DeepAR exploration | Day-by-day 280-model design abandoned as too slow |
| Rank verification | Author-reported label; not matched to an official final row | Author-reported label; author comments carry a "4th in this Competition" badge; not matched to an official final row |

The approaches agree that the fixed 28-day task and the hierarchy make validation and level consistency the hard parts, and both authors built on community LightGBM feature kernels. They differ on the hierarchy axis: the second-place system models top and bottom levels independently and aligns them, while the fourth-place system partitions by store and week and does not attempt hierarchy reconciliation. No simpler documented solution offers a verified better tradeoff — the fourth-place single-model design is the simpler pole, but neither report publishes a score that would confirm it underperforms. [claim:comparison-basis-01]

**Evidence labels.** Source-reported means the statement is attributed to an inspected author or official source; reproduced means this project executed the claim; editorial-inference means this guide's synthesis. No M5 claim in this guide is reproduced; the fourth-place code was inspected as documentation but not executed, and the actual-data project below is a separate bounded exercise with its own labels.

## Decisive techniques and evidence

The second-place account describes hierarchy-level forecasts that are aligned and ensembled; the fourth-place account describes store/week partitions with one LightGBM model and no recursive features. [claim:approach-2nd-01] [claim:approach-4th-01] These are system descriptions, not isolated ablations. The fourth-place author's qualitative compute statement is not a measured resource bound. [claim:validation-4th-01]

**Hierarchy handling is the main axis of divergence (both; documented, not isolated).** The second-place author aligns bottom-level LightGBM forecasts with a top-level N-BEATS stream and ensembles five bottom-level variants around the best fit; the fourth-place author partitions by store and week with no hierarchy modeling, and the second-place author's explicit reconciliation attempts (MinT/OLS/WLS) failed. No shared split exists to compare the two designs. [claim:comparison-basis-01] [View the alignment claim](#evidence-solution-m5-2nd-alignment-selection-01) [View the structure claim](#evidence-solution-m5-4th-model-structure-01)

**Bottom-up with no historic-sales features (second place; present, not isolated).** The author's hypothesis is that external drivers (price, date-time, SNAP) explain purchases without rollings or lags, and states the hypothesis held empirically for this dataset only. Missing trend/seasonality was corrected with a custom asymmetric loss multiplier, unverified against post-hoc shifting. [View the bottom-model claim](#evidence-solution-m5-2nd-bottom-model-01) [View the custom-loss claim](#evidence-solution-m5-2nd-custom-loss-01)

**Store/week partitioning as a compute/memory strategy (fourth place; present, not isolated).** The author abandoned a day-by-day design (280 models) as too slow without a substantial accuracy improvement, keeping 40 weekly models with per-week lags, and used 10% item sampling to hold compute down. This is a documented cost tradeoff, not a measured ablation. [View the structure claim](#evidence-solution-m5-4th-model-structure-01) [View the failed daily design](#evidence-solution-m5-4th-unsuccessful-daily-01)

**No recursive features (fourth place; practicality judgment).** The author avoids recursive/autoregressive features because error accumulation compounds over the 28-day horizon in practice. This is a stated design principle, not a measured ablation. [View the metric claim](#evidence-solution-m5-4th-metric-eval-detail-01)

**Also present but unevaluated in isolation:** the N-BEATS top-level stream, the 15-variant multiplier ensemble, the Tweedie objective, and store-level training splits. The sources do not measure their individual contributions.

## Bounded lesson

The safest takeaway is methodological: establish whether a candidate strategy is stable across multiple forecast origins before adding a more complex hierarchy stream. The historical reports motivate that test but do not show which design wins on the same folds or under the same compute budget. [claim:lesson-01]

## Suggested first experiment

Start with the [executed rolling-origin teaching lab](/exercises/#exercise-m5-rolling-origin). Its generated data and unweighted MAE demonstrate a workflow; they do not reproduce M5 data, WRMSSE, or either historical solution.


On data the reader is authorized to use, create a simple weekly seasonal baseline and score it on several rolling 28-day origins with the official WRMSSE implementation. Then add one store/week-partitioned model or one separately forecast hierarchy level, keeping origins and aggregation fixed. Record every origin; do not infer compute requirements or expected gains from these write-ups. [claim:experiment-01]

## Gaps

The inspected sources do not provide comparable numeric validation scores, complete final-pipeline hardware/runtime, or a reproducible pinned code-and-data receipt. [claim:gaps-01] The second- and fourth-place write-up labels are not independently matched to official final leaderboard rows in this source set. [claim:rank-2nd-01] [claim:rank-4th-01] The “not too much compute” description is qualitative only. [claim:validation-4th-01]

Remaining gaps after the 2026-12-05 re-inspection: no WRMSSE value is reported for either author's own solution; the fourth-place author confirmed a validation protocol but published no per-fold values; the second-place report has no validation recipe, no code link, and no final-pipeline compute; the two fourth-place resource reports disagree on memory (32 GB in the comment thread versus 16 GB in the README); and neither author was matched to an official final-leaderboard row. [claim:gaps-02]

## Unsuccessful approaches

Documented attempts that did not work, as reported by the sources; none is a controlled ablation. [claim:unsuccessful-01]

Matthias reports an unsuccessful MinT/OLS/WLS reconciliation attempt on a rented 128 GB instance overnight. This was an exploratory attempt, not a profile of the final solution, and exact hours are not reported; the author suspects a residual-computation error and notes that with more than 30,000 bottom-level signals against just over 100 top-level signals, OLS/WLS was impractical. [claim:failed-reconciliation-01] [View the failed-attempt claim](#evidence-solution-m5-2nd-failed-reconciliation-01)

Matthias also lists early exploration with DeepAR and other ideas among approaches that did not work out, without details or numbers. [View the exploration claim](#evidence-solution-m5-2nd-deepar-01)

monsaraida tried a day-by-day model design (28 days by 10 stores, 280 models) but abandoned it because it would take too long without a substantial accuracy improvement, switching to 40 weekly models (4 weeks by 10 stores); no runtime or accuracy numbers are reported for the attempt. [View the failed-design claim](#evidence-solution-m5-4th-unsuccessful-daily-01)

These attempts are informative because each came from the same author's pipeline: the second-place author kept the aligned two-stream design after reconciliation failed, and the fourth-place author kept the weekly partitioning after the day-by-day design proved too slow.

## Compute and reproduction

The second-place record marks reproduction as not assessed and leaves final-pipeline resources unknown; the fourth-place record is code-available — documentation inspected but not executed — with source-reported resource entries scoped to one holdout training run and the README reproduction server. The reported overnight reconciliation attempt is scoped only to that failed experiment; it does not establish final-system memory or runtime. [claim:gaps-01] [claim:failed-reconciliation-01]

**Resource scope (asymmetric).** The fourth-place author reports about 15 hours per holdout set on an 8-core/32GB memory machine and used 10% random sampling of items to reduce compute; the repository README lists an AWS EC2 m5.2xlarge (8 vCPUs, 16 GB memory, Ubuntu Server 18.04) as the reproduction server. The final d_1–d_1941 training runtime is not reported. The second-place report mentions only the 128 GB instance rented for the failed reconciliation attempt; its final-pipeline hardware and runtime are unknown. Neither author reports total experimentation cost, and the two fourth-place memory figures differ and are recorded without reconciliation. [claim:compute-asymmetry-01] [View the compute claim](#evidence-solution-m5-4th-resource-01) [View the server claim](#evidence-solution-m5-4th-repro-server-01)

**Code availability (asymmetric).** The fourth-place author linked a reproduction repository at revision 33f868401b8f9b85a579b39b0acd2277075676fa whose README documents fold_id semantics (last training day), weekly/monthly/day-by-day prediction-horizon modes, a sampling_rate flag, and the 40 store-week LightGBM model layout; it was inspected as documentation, not executed, so no reproduction receipt exists. A commenter referenced a community copy under Mcompetitions/M5-methods, which is not separately registered. No author code link appears in the re-inspected second-place write-up, which credits community kernels used as starting points (kyakovlev M5 feature kernels, ragnar123 group-kfold CV, steverab GluonTS template, tnmasui WRMSSE dashboard, lebroschar aggregation kernel). [claim:code-status-01] [View the code claim](#evidence-solution-m5-4th-code-availability-01)

## Transferable lessons and limits

**What could transfer.** For a new hierarchical, intermittent-demand forecasting problem with a fixed evaluation window, two hypotheses carry over from the reviewed reports: (a) a partitioned single-model design (per store, per horizon segment) can serve as a compute/memory strategy before ensembling — the fourth-place report chose it deliberately after a day-by-day design proved too slow and documented its per-holdout cost; and (b) bottom-up/top-down alignment can serve as a level-correction mechanism — the second-place report aligns bottom-level forecasts with a top-level N-BEATS stream. [claim:transfer-01]

**When it does not transfer.** These lessons presuppose a hierarchy with aggregated-evaluation weighting (WRMSSE-style), intermittent demand, and fixed evaluation windows. They do not transfer to non-hierarchical targets, continuously distributed demand, or metrics that do not weight aggregated accuracy. The fourth-place author's choice to avoid recursive features is a practicality judgment about error accumulation, not a measured ablation, and the 15-hour-per-holdout figure is scoped to one machine and design. [claim:transfer-01]

**A disconfirming experiment.** Run the partitioned single-model design and the alignment design on one frozen expanding-window fold set with identical features and compute budget; if neither beats a seasonal baseline by a consistent margin across folds, the hierarchy lessons do not transfer to that problem. This experiment is proposed, not measured. [claim:transfer-01]

**Canonical practices.** The [validation-checks practice](/practices/validation-checks/) governs the fold protocol above — the fourth-place expanding-window design is an instance of matching validation to the prediction boundary, and its unstable-score report is the cautionary case. The [compute-resource-planning practice](/practices/compute-resource-planning/) governs the compute figures — the fourth-place per-holdout measurement is an instance of scoping resources from measured runs, and the missing second-place pipeline profile is the gap it warns about.

## Sources, gaps, and corrections

The task, data files, metric, horizons, and rules are linked to Kaggle's overview, Data, and Rules pages. The model descriptions, metric-prioritization decision, and holdout windows are from independent participant write-ups. Rank labels remain author-reported because no final-row match was established in the source audit. No score, hardware capacity, or reproduction claim is inferred from rankings. [claim:task-01] [claim:data-structure-01] [claim:rules-data-01] [claim:rules-participation-01] [claim:rules-amlt-01] [claim:horizon-01] [claim:approach-2nd-01] [claim:approach-4th-01] [claim:metric-priority-01] [claim:rank-2nd-01] [claim:rank-4th-01]

Readable links: official overview <https://www.kaggle.com/competitions/m5-forecasting-accuracy/overview>, official competitors guide PDF <https://storage.googleapis.com/kaggle-forum-message-attachments/772349/15032/M5-Competitors-Guide-Final-10-March-2020.pdf>, data description <https://www.kaggle.com/competitions/m5-forecasting-accuracy/data>, rules <https://www.kaggle.com/competitions/m5-forecasting-accuracy/rules>, leaderboard <https://www.kaggle.com/competitions/m5-forecasting-accuracy/leaderboard>, second-place write-up <https://www.kaggle.com/competitions/m5-forecasting-accuracy/writeups/matthias-2nd-place-solution>, fourth-place write-up <https://www.kaggle.com/competitions/m5-forecasting-accuracy/writeups/monsaraida-4th-place-solution>, and fourth-place reproduction code <https://github.com/monsaraida/kaggle-m5-forecasting-accuracy-4th-place>.

**Re-inspection note (2026-12-05).** Both write-ups and the official Data tab were re-inspected through a rendering proxy (r.jina.ai); direct fetches returned only the page shell. The fourth-place author's GitHub repository and README were inspected as documentation (repository page, README, commit listing), not executed. The re-inspection confirmed the existing architecture claims and added the confirmed fold protocol, per-holdout compute, the reproduction repository, the abandoned day-by-day design, and the exact Data-tab file ranges. No material correction is recorded. Reviewer: Claude Sonnet high-effort; review date: 2026-10-26; the completeness level, status, and review fields are unchanged in this change; the exact-head review that followed is recorded in the frontmatter.

## Unresolved questions

- Can either write-up be matched to its final official leaderboard row and exact team identity?
- What validation origins, metric implementation, and selection rules supported the second-place team's stream alignment?
- What were the final-pipeline runtime, memory, and resource costs for either approach?
- Can the reported holdout windows be reproduced from pinned code and data, with all hierarchy levels scored identically?
- What per-fold WRMSSE values did the fourth-place author observe across the five holdouts? The author said they would "check later" and the retrieved thread does not contain them.
- Did the second-place author publish code elsewhere, and which validation windows did the alignment selection use?
- Do the 32 GB (comment thread) and 16 GB (README) fourth-place machine figures refer to the same run?

### Actual-data package status

The [bounded actual-data project](#exercise-m5-actual-data) for [#72](https://github.com/natgurlain/kaggle-bible/issues/72) is **actual-data verified** for one recorded run. It compares the same seasonal forecasts on ten bottom series, the first item in file order for each store, frozen before running. It uses three historical 28-day horizons of the official, unmodified validation-period files. On 2026-10-26, with Python 3.12.13 on Darwin arm64, the four-week mean lowered unweighted MAE from 0.6774 to 0.6375 overall. It was worse at the first origin (0.6232 versus 0.6000), and across the 30 series-by-origin cells it was better in 12, worse in 15 and tied in 3. A notebook run of the same package matched the script run exactly. This is one machine and one run on a small slice of roughly 30,000 bottom series. Unweighted MAE and optional bottom-slice diagnostics do not establish full-hierarchy official WRMSSE, a leaderboard score, learner compute requirements or a winning reproduction; no submission was made. See the [private-input setup and run record](https://github.com/natgurlain/kaggle-bible/blob/main/docs/m5-actual-data-setup.md).
