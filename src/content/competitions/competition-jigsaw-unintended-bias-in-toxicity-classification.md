---
# PUBLISHED Level 2 evidence map; exact-head independent review APPROVE on head 11e6c4f (PR #111, 2026-12-05).
schema_version: 1
id: competition-jigsaw-unintended-bias-in-toxicity-classification
slug: jigsaw-unintended-bias-in-toxicity-classification
status: published
title: "Jigsaw Unintended Bias in Toxicity Classification: a composite bias-aware metric and subgroup diagnostics"
summary: >-
  An evidence map of the 2019 Jigsaw toxicity competition: predicting
  fractional toxicity while minimizing unintended bias against mentions of
  identities, scored by a composite metric that averages overall AUC with
  subgroup-restricted BPSN/BNSP power means. Four independently authored
  top-ten write-ups show transformer ensembles paired with either
  metric-approximating bias losses or plain-loss raw-text training.
short_summary: "Jigsaw toxicity detection under a bias-aware AUC metric: transformer ensembles paired with subgroup losses and raw-text training."
reviewed_by: review-jigsaw subagent qwen4-35b-a3b (policy-named Claude Sonnet unavailable)
reviewed_at: '2026-12-05'
meta_kaggle_id: "12500"
kaggle_bible_completeness_level: 2
kaggle_bible_completeness_label: evidence-map
editorial_status: published
kaggle_slug: jigsaw-unintended-bias-in-toxicity-classification
competition_url: "https://www.kaggle.com/competitions/jigsaw-unintended-bias-in-toxicity-classification"
end_date: "2019-07-18"
coverage: reviewed
modalities:
  - text
tasks:
  - binary-classification
dataset_characteristics:
  - sparse
  - imbalanced
metrics:
  - id: jigsaw-bias-auc
    name: "Jigsaw Bias AUC"
    direction: maximize
    aggregation: >-
      weighted sum (all four weights 0.25) of overall ROC AUC and the p = -5
      generalized means of the per-identity Subgroup, BPSN, and BNSP AUC
      submetrics over evaluated identity subgroups
    source_id: source-jigsaw-wayback-2019
learning_goals:
  - "Explain how a composite bias-aware metric (overall AUC plus subgroup-restricted BPSN/BNSP power means) reshapes training objectives and validation."
  - "Compare metric-approximating bias losses against plain-loss transformer ensembling using documented top-ten solutions."
  - "Use subgroup diagnostics (Subgroup/BPSN/BNSP AUC) as a development signal rather than only the aggregate score."
solution_ids:
  - solution-jigsaw-odsai
  - solution-jigsaw-vecxoz
practice_ids:
  - practice-metric-difference-anchoring
  - practice-model-comparison
source_ids:
  - source-jigsaw-official-overview
  - source-jigsaw-official-data
  - source-jigsaw-official-rules
  - source-jigsaw-official-leaderboard
  - source-jigsaw-wayback-2019
  - source-jigsaw-meta-inventory
  - source-jigsaw-discovery-index
  - source-jigsaw-odsai-writeup
  - source-jigsaw-odsai-slides
  - source-jigsaw-vecxoz-writeup
  - source-jigsaw-dsi-writeup
  - source-jigsaw-thuwyh-writeup
  - source-jigsaw-thuwyh-code
  - source-jigsaw-paper-nuanced-metrics
claims:
  - id: task-01
    statement: >-
      Jigsaw Unintended Bias in Toxicity Classification asks participants to
      build a model that recognizes toxicity and minimizes unintended bias
      with respect to mentions of identities, using a dataset labeled for
      identity mentions and a metric designed to measure unintended bias.
      The host is the Conversation AI team, a research initiative founded by
      Jigsaw and Google; the competition followed the 2017 Toxic Comment
      Classification Challenge and was a kernels-only competition.
    kind: source-reported
    evidence:
      - source_id: source-jigsaw-wayback-2019
        locator: "Description post (host), 'In this competition' paragraph"
        support_summary: >-
          "In this competition, you're challenged to build a model that
          recognizes toxicity and minimizes this type of unintended bias with
          respect to mentions of identities... a dataset labeled for identity
          mentions and optimizing a metric designed to measure unintended
          bias." The same post describes Conversation AI as "a research
          initiative founded by Jigsaw and Google (both part of Alphabet)".
      - source_id: source-jigsaw-official-overview
        locator: "Page header and host FAQ"
        support_summary: >-
          The live page header lists Jigsaw/Conversation AI as the host and
          marks the competition as a Featured Code Competition.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official competition framing, 2019 edition."
    limitations: "Does not certify current data availability or any historical score."
  - id: data-01
    statement: >-
      The comments come from an archive of the Civil Comments platform: about
      2 million public comments created from 2015 to 2017 on approximately 50
      English-language news sites, made available as an open archive when
      Civil Comments shut down in 2017. Comment text is in comment_text;
      toxicity attributes (target and subtypes) are fractional values
      representing the fraction of human raters, and for evaluation test
      examples with target >= 0.5 are considered positive (toxic).
    kind: source-reported
    evidence:
      - source_id: source-jigsaw-wayback-2019
        locator: "Description post (host), Background and data sections"
        support_summary: >-
          "At the end of 2017 the Civil Comments platform shut down and chose
          make their ~2m public comments from their platform available in a
          lasting open archive"; "These public comments were created from
          2015 - 2017 and appeared on approximately 50 English-language news
          sites"; "This attribute (and all others) are fractional values
          which represent the fraction of human raters who believed the
          attribute applied to the given comment."
      - source_id: source-jigsaw-official-data
        locator: "Data page, target evaluation rule"
        support_summary: >-
          The data page states target >= 0.5 will be considered to be in the
          positive class (toxic), and that the evaluation target was a
          binarized version of the toxicity column reconstructable with a
          >= 0.5 threshold.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official data description at access time; archive provenance per the 2019 host post."
    limitations: "Row counts are not shown on the live data page because the data files are gated behind rules acceptance."
  - id: data-02
    statement: >-
      Identity-mention labels cover only a subset of the data: the hosts
      combined approximately 250,000 comments likely to contain identity
      references (found with model predictions plus word matching) with
      approximately 250,000 randomly selected comments, labeling about
      500,000 comments via Figure Eight with labels from up to 10 people per
      comment. Only identities with more than 500 examples in the test set
      (combined public and private) are included in the evaluation; the data
      page marks these in bold, and the nine evaluated identities are male,
      female, homosexual_gay_or_lesbian, christian, jewish, muslim, black,
      white, and psychiatric_or_mental_illness.
    kind: source-reported
    evidence:
      - source_id: source-jigsaw-official-overview
        locator: "Host FAQ, identity-annotation questions"
        support_summary: >-
          "we used a combination of model predictions and word matching to
          find approximately 250,000 comments that were likely to contain
          identity references... combined that data with ~250,000 randomly
          selected comments to generate a set of ~500,000 to be labeled";
          identity mentions were labeled via Figure Eight with "labels from
          up to 10 people per comment".
      - source_id: source-jigsaw-official-data
        locator: "Data page, identity columns"
        support_summary: >-
          "Only identities with more than 500 examples in the test set
          (combined public and private) will be included in the evaluation
          calculation. These identities are shown in bold." The bolded
          identity columns are the nine listed in the statement.
      - source_id: source-jigsaw-dsi-writeup
        locator: "Loss code block, identity_columns list"
        support_summary: >-
          The 7th-place team's code lists exactly those nine identities in
          identity_columns, independently matching the evaluated set.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official FAQ and data page at access time."
    limitations: "The bold formatting of the identity list in the markdown capture is indirect evidence of the host's 'shown in bold' rule; the seven other non-bold identity columns are excluded by that rule."
  - id: data-03
    statement: >-
      Identical comment text may have been labeled with different targets or
      subgroups, so text alone does not determine the label.
    kind: source-reported
    evidence:
      - source_id: source-jigsaw-official-data
        locator: "Data page, notes on duplicate text"
        support_summary: >-
          The data page notes that the same text may have been labeled with
          different targets or subgroups.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official data page at access time."
    limitations: "No per-example duplication statistics are published."
  - id: metric-01
    statement: >-
      The competition metric is Jigsaw Bias AUC, maximized. It combines the
      overall AUC with three bias submetrics — Subgroup AUC (restrict to
      comments mentioning an identity), BPSN AUC (non-toxic identity-mentioning
      examples vs toxic non-mentioning), and BNSP AUC (toxic
      identity-mentioning vs non-toxic non-mentioning) — computed per identity
      subgroup and aggregated with a generalized power mean at p = -5 to
      emphasize the worst-performing subgroups. The final score is
      score = w0 * AUC_overall + sum over the three submetrics of w_a * M_p,
      with all four weights set to 0.25.
    kind: source-reported
    evidence:
      - source_id: source-jigsaw-wayback-2019
        locator: "Evaluation post (host), 'Generalized Mean of Bias AUCs' and 'Final Metric' sections"
        support_summary: >-
          "For this competition, we use a p value of -5 to encourage
          competitors to improve the model for the identity subgroups with the
          lowest model performance"; "score = w_0 AUC_overall + sum_{a=1}^{A}
          w_a M_p(m_{s,a})" with "A = number of submetrics (3)" and "all four
          w values set to 0.25".
      - source_id: source-jigsaw-meta-inventory
        locator: "Inventory row id=12500: metric_abbreviation, metric_name, metric_direction"
        support_summary: "Inventory records metric JigsawBiasAUC, name 'Jigsaw Bias AUC', direction maximize."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Historical competition configuration; metric definition as archived in the 2019 Evaluation post."
    limitations: "The live page no longer renders the Evaluation post; the definition comes from the registered Wayback snapshot."
  - id: metric-02
    statement: >-
      The metric is threshold-agnostic — it evaluates raw model scores rather
      than converting them to binary predictions — and the hosts describe it
      as similar to the Equality of Odds criteria; the underlying bias-metric
      family (Subgroup/BPSN/BNSP AUC) is documented in the paper "Nuanced
      Metrics for Measuring Unintended Bias with Real Data in Text
      Classification" (Borkan, Dixon, Sorensen, Thain, Vasserman, 2019).
    kind: source-reported
    evidence:
      - source_id: source-jigsaw-official-overview
        locator: "Host FAQ, metric questions"
        support_summary: >-
          "The metric used here is similar to the Equality of Odds criteria
          presented in Equality of Opportunity in Supervised Learning"; "Our
          metrics differ from other similar metrics in that they are
          threshold-agnostic, meaning that we evaluate on the raw model scores
          themselves".
      - source_id: source-jigsaw-paper-nuanced-metrics
        locator: "Abstract"
        support_summary: >-
          The paper introduces the bias metrics (including Subgroup, BPSN, and
          BNSP AUC variants) used by the competition; the official Evaluation
          post cites it as the source of the metric family.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official FAQ and paper abstract at access time."
    limitations: "The paper body was only partially inspected (abstract plus metric-terminology verification); the competition's own Evaluation post is authoritative for the scoring actually used."
  - id: lifecycle-01
    statement: >-
      The competition was a kernels-only, two-stage event: the public
      leaderboard was computed on the stage-1 test set, and finalists' kernels
      were re-run on a withheld private test set, with the final ranking
      determined by the private leaderboard. Timeline per the archived posts:
      entry and team-merger deadline June 19, 2019; final submission deadline
      June 26, 2019 with up to 2 final submissions selected for re-scoring;
      kernel re-runs June 27 to July 10, 2019; deadlines at 11:59 PM UTC.
      Prizes totaled USD 65,000 ($12,000 / $10,000 / $8,000 for places 1–3
      and $5,000 each for places 4–10). Maximum team size was 5 and
      participants could submit a maximum of 5 entries per day. The
      meta-Kaggle inventory records 2,634 teams, 3,129 competitors, and 4,377
      submissions, but its deadline_at (2019-07-18T19:35:00Z) does not match
      the rules-page final submission deadline (2019-06-26) or the re-run
      window ending 2019-07-10; the discrepancy is unresolved.
    kind: source-reported
    evidence:
      - source_id: source-jigsaw-official-leaderboard
        locator: "Leaderboard page structure note"
        support_summary: >-
          "This is a Kernels Competition with two stages"; the final ranking
          comes from a re-run on a withheld private test set.
      - source_id: source-jigsaw-wayback-2019
        locator: "Timeline and Prizes posts (host)"
        support_summary: >-
          "June 19, 2019 - Entry deadline... June 26, 2019 - Final submission
          deadline... Remember to select your two best submissions to be
          rescored during the re-run period... June 27 to July 10, 2019 -
          Kernel Re-runs on Private Test Set. All deadlines are at 11:59 PM
          UTC"; prizes listed as 1st $12,000, 2nd $10,000, 3rd $8,000, and
          4th–10th $5,000 each.
      - source_id: source-jigsaw-official-rules
        locator: "Rules page, team and submission limits"
        support_summary: >-
          "maximum team size is 5"; "You may submit a maximum of 5 entries per
          day"; June 19 and June 26, 2019 deadlines.
      - source_id: source-jigsaw-meta-inventory
        locator: "Inventory row id=12500: enabled_at, deadline_at, reward_quantity, num_prizes, max_team_size, team/competitor/submission counts"
        support_summary: >-
          Inventory records enabled 2019-03-29T17:23:55Z, deadline_at
          2019-07-18T19:35:00Z, USD 65,000 across 10 prizes, max team size 5,
          2,634 teams, 3,129 competitors, 4,377 submissions.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Historical competition configuration; dates as archived on the 2019 pages and in the 2026-09-22 inventory snapshot."
    limitations: "The inventory deadline_at disagrees with the rules-page and archived-timeline dates; no source explains the difference, so both are reported."
  - id: leaderboard-01
    statement: >-
      The 2026-12-04 registered leaderboard capture was partial: it showed
      7th place "[DSI] kaggler-ja PPPAP" at 0.94660 and 10th place "Harness
      the beasts" at 0.94649, with rows for ranks 1–6 missing from the
      rendered page; first place was therefore carried as author-reported at
      authoring time (the 1st-place team's slides state "1st place in Public
      and Private Leaderboard" and their write-up is titled as the 1st-place
      solution). The author-observed 2026-12-07 re-fetch rendered all 49
      rows, including the previously absent ranks 1–6: rank 1 "[ods.ai]
      Toxiciology" 0.94734 (members sh73ch, bolkonsky, nprokoptsev —
      matching the slides' team), rank 2 "Limerobot" 0.94720, rank 3
      "F.H.S.D.Y" 0.94707, rank 4 "COMBAT WOMBAT" 0.94706, rank 5 "vecxoz"
      0.94683, rank 6 "yuval r" 0.94678. Independent same-day re-checks
      (r.jina.ai, ~12s pacing, retries) could NOT reproduce ranks 1–6:
      Toxiciology and the top rows were absent in 2 reviewer fetches, so
      the top-row render is intermittent and first place is not
      independently verified from the leaderboard. The 10th-place row is
      independently confirmed by that team's GitHub README (private LB
      0.94649, 10th place).
    kind: source-reported
    evidence:
      - source_id: source-jigsaw-official-leaderboard
        locator: "Rendered final-leaderboard rows (partial capture on 2026-12-04; author-observed all-49-row render on 2026-12-07, not independently reproduced)"
        support_summary: >-
          The 2026-12-04 capture shows rows 7–49 with gaps; rank 7 row
          "[DSI] kaggler-ja PPPAP" score 0.94660; rank 10 row "Harness the
          beasts" score 0.94649; ranks 1–6 absent from the capture. The
          author-observed 2026-12-07 re-fetch rendered all 49 rows including
          ranks 1–6 (rank 1 "[ods.ai] Toxiciology" 0.94734), but independent
          same-day re-checks could not reproduce them (absent in 2 reviewer
          fetches) — intermittent.
      - source_id: source-jigsaw-thuwyh-code
        locator: "Repository README"
        support_summary: >-
          "Team Name: Harness the beasts|驯服巨兽; Private Leaderboard Score:
          0.94649; Private Leaderboard Place: 10th".
      - source_id: source-jigsaw-odsai-slides
        locator: "'Final standing' slide"
        support_summary: >-
          "Result — 1st place in Public and Private Leaderboard."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official final leaderboard as partially captured on 2026-12-04 (medal icons in that capture appear misaligned with rank numbers and are not treated as evidence); author-observed re-fetch on 2026-12-07, where all 49 rows rendered with medals aligned (gold ranks 1-16, silver from 17) — not independently re-verified."
    limitations: "Ranks 1–6 were not captured at authoring time, so the first-place standing rested on author self-reports; the author-observed 2026-12-07 re-fetch rendered the rank-1 row ([ods.ai] Toxiciology 0.94734), but independent same-day re-checks could not reproduce it, so the gap is not independently closed and the top rows remain intermittent."
  - id: approach-01
    statement: >-
      All four documented top-ten approaches are transformer-centric ensembles:
      1st place ranked a blend of 2x XLNet, 2x BERT, and GPT-2 medium; 5th
      place averaged nine models (six BERT variants, a BiLSTM with FastText
      and GloVe embeddings, GPT-2 Large, and XLNet Large); 7th place blended
      seven models (LSTM, GPT-2, and five BERT variants; no XLNet) out of more
      than 100 models trained during the competition; 10th place combined six
      BERTs, GPT-2, and 13 RNNs.
    kind: source-reported
    evidence:
      - source_id: source-jigsaw-odsai-writeup
        locator: "'Solution' list, item 6"
        support_summary: "Rank average ensemble of 2x XLNet, 2x BERT and GPT2 medium."
      - source_id: source-jigsaw-vecxoz-writeup
        locator: "Final-solution model list"
        support_summary: "Weighted average of 9 models: BERT Base Uncased/Cased, BERT Large Uncased/Cased, BERT Large Uncased/Cased WWM, BiLSTM with FastText and GloVe, GPT-2 Large, XLNet Large."
      - source_id: source-jigsaw-dsi-writeup
        locator: "Final-submission code block and model-count statement"
        support_summary: >-
          "we trained over 100 models which included, LSTMs, BERT Base, BERT
          Large, GPT-2, XLNet, ElMo and ULMFit"; final submission was
          "LSTM * 0.15 + GPT2 * 0.05 + BERT_BASE_UNCASED * 0.2 BERT_BASE_CASED
          * 0.2 + BERT_LARGE_WWM_UNCASED * 0.2 + BERT_LARGE_WWM_CASED * 0.1 +
          BERT_LARGE_CASED * 0.1" with no XLNet.
      - source_id: source-jigsaw-thuwyh-writeup
        locator: "Model and blending sections"
        support_summary: >-
          Six BERT models blended with weights 0.25/0.15/0.2/0.2/0.12/0.08,
          13 RNN models averaged, and the BERT blend, RNN blend, and GPT-2
          combined with weights 0.88/0.06/0.06.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Author-reported final compositions from the four registered write-ups."
    limitations: "Ranks 2–4, 6, and 8–9 are not registered; the pattern claim covers only the four documented write-ups."
  - id: approach-02
    statement: >-
      Bias-aware training objectives are a documented, repeated strategy among
      the top teams: 1st place trained with a custom "mimic" loss that
      approximates the composite metric (per-example subgroup/BPSN/BNSP-masked
      BCE aggregated with a power mean; the published snippet uses power = 5.0)
      alongside auxiliary tasks, and their slides attribute an improvement
      "0.9441 => 0.9452" to the approximation without stating the split; 7th
      place used a weighted multi-task BCE whose per-example weights combine
      overall, subgroup, BPSN, and BNSP membership indicators over the nine
      evaluated identities; 10th place used a multi-task loss
      (loss1 * 0.02 + loss2 over binarized target plus auxiliary subtype
      labels) and reported trying many other loss functions to fit the metric.
      The hosts themselves recommended watching individual submetric results
      (via their benchmark kernel) while developing models.
    kind: source-reported
    evidence:
      - source_id: source-jigsaw-odsai-writeup
        locator: "mimic-loss code block"
        support_summary: >-
          The snippet computes subgroup/BPSN/BNSP masks over the identity
          columns, applies BCE per slice, and aggregates with a power mean
          (power = 5.0) to penalize the worst-performing groups.
      - source_id: source-jigsaw-odsai-slides
        locator: "'Approximating metric' slide"
        support_summary: >-
          "AUC -> BCE. Use positive exponent in power mean to penalize the
          worst performing group in terms of BCE. 0.9441 => 0.9452."
      - source_id: source-jigsaw-dsi-writeup
        locator: "Loss code block"
        support_summary: >-
          Weights start at 1/4 for the overall term, then add subgroup
          membership count / 4, then the BPSN and BNSP indicator terms, over
          the nine evaluated identity columns; auxiliary labels are the six
          toxicity subtypes.
      - source_id: source-jigsaw-thuwyh-writeup
        locator: "'MTL custom loss' section"
        support_summary: >-
          "The final loss = loss1 * 0.02 + loss2. We tried a lot of other loss
          functions to fit the metric, and this one worked best."
      - source_id: source-jigsaw-wayback-2019
        locator: "Evaluation post (host), closing recommendation"
        support_summary: >-
          "While the leaderboard will be determined by this single number, we
          highly recommend looking at the individual submetric results, as
          shown in this kernel, to guide you as you develop your models."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Author-reported training objectives; the 1st-place improvement figure does not state its evaluation split."
    limitations: >-
      The competition metric's generalized mean uses p = -5 while the 1st-place
      loss snippet uses a positive power (5.0) to emphasize the worst group;
      the two are related but not claimed identical here. No ablation across
      teams isolates the contribution of the bias-aware losses.
  - id: approach-03
    statement: >-
      The 5th-place solution is a documented counterpoint: every model except
      the final LSTM was trained on raw text with no cleaning, preprocessing,
      or feature engineering, using a plain weighted sigmoid
      cross-entropy (BCEWithLogitsLoss) with target variants including the six
      toxicity subtypes. Its best single model, BERT Large Cased, reached
      public leaderboard 0.94482; ensemble weights were chosen by exhaustive
      search on a 95/5 cold holdout with public-LB tuning. The write-up
      reports no final private-LB score.
    kind: source-reported
    evidence:
      - source_id: source-jigsaw-vecxoz-writeup
        locator: "Data, loss, validation, and model-list sections"
        support_summary: >-
          Raw-text training for all models except the LSTM; "weighted sigmoid
          cross-entropy loss (torch BCEWithLogitsLoss) with different sets of
          weights and target variants (including 6 additional [subtypes])";
          "LSTM on 95% of data, leaving 5% as cold holdout for validation"
          with the final LSTM trained on the full dataset; "BERT Large Cased
          ========> Best single" at 0.94482; comment-thread reply "Exhaustive
          search using 5% validation set and tuning on public LB."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Author-reported; public-LB figure is stage-1 only."
    limitations: "No private-LB figure is reported, so the score cannot be positioned against final standings."
  - id: failures-01
    statement: >-
      Documented unsuccessful attempts include the 7th-place team's list —
      ELMo, ULMFit, XLNet, and BERT multi_cased as models; exotic LSTM
      embeddings (lexvec, Probabilistic FastText, GN-GloVe, numberbatch),
      statistical features, and excessive preprocessing for the LSTM; and LM
      pretraining on external data (Old Toxic, Quora) plus excessive
      preprocessing for BERT — and the 10th-place team's statement that they
      tried many other loss functions before settling on their multi-task
      loss. The 1st-place team's slides list ideas from the 3rd-, 4th-, and
      8th-place teams (negative down-sampling, an LSTM char-level model,
      multi-sample dropout) as "good ideas which can improve result further"
      that they did not adopt.
    kind: source-reported
    evidence:
      - source_id: source-jigsaw-dsi-writeup
        locator: "'What didn't work for us' section"
        support_summary: >-
          "ElMo, ULMFit, XLNet, BERT multi_cased"; LSTM: "embeddings (lexvec,
          Probabilistic FastText, GN-GloVe, numberbatch)", "statistical
          features", "Excessive preprocessing"; BERT: "LM pretraining(use Old
          toxic, Quora)", "Excessive preprocessing".
      - source_id: source-jigsaw-thuwyh-writeup
        locator: "'MTL custom loss' section"
        support_summary: >-
          "We tried a lot of other loss functions to fit the metric, and this
          one worked best." (no further detail on the alternatives).
      - source_id: source-jigsaw-odsai-slides
        locator: "'Good ideas which can improve result further' slide"
        support_summary: >-
          "3rd place— Negative down sampling during training... 4th place—
          Add LSTM char-level model... 8th place— Multi-Sample Dropout".
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Author-reported; the 7th-place list is their own trial history, not a general verdict on those models."
    limitations: "The 10th-place team gives no detail on which loss functions failed; the slide's third/fourth/eighth-place attributions are the 1st-place team's community references, not registered write-ups."
  - id: lesson-01
    statement: >-
      Under a composite bias-aware metric, the reviewed top teams split
      between metric-approximating training objectives (1st, 7th, and 10th
      places all built losses that mirror subgroup/BPSN/BNSP structure) and
      plain-loss, raw-text transformer ensembling (5th place, public 0.94482
      with its best single model). The documented evidence supports the
      bounded lesson that bias-aware objectives were a widely used ingredient
      of top systems — and that the hosts explicitly recommended tracking
      subgroup diagnostics during development — but it does not establish
      them as an isolated requirement for winning, because no cross-team
      ablation isolates their contribution and the 5th-place result shows a
      strong plain-loss ensemble remained competitive.
    kind: editorial-inference
    evidence:
      - source_id: source-jigsaw-odsai-writeup
        locator: "mimic-loss code block"
        support_summary: The 1st-place team built a loss explicitly approximating the metric's bias structure.
      - source_id: source-jigsaw-dsi-writeup
        locator: "Loss code block"
        support_summary: The 7th-place team weighted examples by subgroup/BPSN/BNSP membership.
      - source_id: source-jigsaw-thuwyh-writeup
        locator: "'MTL custom loss' section"
        support_summary: The 10th-place team selected its loss by trying many alternatives "to fit the metric".
      - source_id: source-jigsaw-vecxoz-writeup
        locator: "Loss section"
        support_summary: The 5th-place team used plain weighted BCE and still reached 0.94482 public with its best single model.
      - source_id: source-jigsaw-wayback-2019
        locator: "Evaluation post (host), closing recommendation"
        support_summary: The hosts recommended watching individual submetric results during development.
    supports_claim_refs:
      - "solution-jigsaw-odsai#metric-approximation-01"
      - "solution-jigsaw-vecxoz#loss-01"
    reproduction_ids: []
    conditions: >-
      Applies to competitions scored by composite, subgroup-sensitive metrics
      with identity-mention annotations; bounded to the four registered
      top-ten write-ups and their official sources.
    limitations: >-
      Does not rank loss designs against each other: the four teams used
      different ensembles, data handling, and compute, and only 5th place
      reports a numeric score comparable across the group (public-LB,
      single-model). Ranks 1st and 5th are author-reported because the
      leaderboard capture is partial.
learning_card:
  outcome: >-
    Explain why bias-aware training objectives and subgroup diagnostics matter
    under composite metrics like Jigsaw Bias AUC, and what the documented
    top-ten solutions did instead.
  prerequisites:
    - "Train a text classifier with a pretrained transformer (e.g., BERT) on fractional labels binarized at a 0.5 threshold."
    - "Compute subgroup-restricted AUC variants (Subgroup/BPSN/BNSP) from identity-mention columns."
  actual_data_access:
    instructions: >-
      For actual-data work, obtain the authorized train/test files from the
      competition data page; sign-in and rule acceptance are required.
      Competition data is not bundled.
    url: "https://www.kaggle.com/competitions/jigsaw-unintended-bias-in-toxicity-classification/data"
---

# Jigsaw Unintended Bias in Toxicity Classification: a composite bias-aware metric and subgroup diagnostics

## At a glance

Jigsaw Unintended Bias in Toxicity Classification (Kaggle id 12500, March–July 2019) asked participants to build a toxicity model that also minimizes unintended bias against mentions of identities [claim:task-01]. The instructive part is the evaluation design: the score is not plain AUC but a composite — overall AUC plus three subgroup-restricted bias submetrics (Subgroup, BPSN, BNSP), each aggregated across identity subgroups with a p = -5 power mean and weighted 0.25 against the overall term [claim:metric-01]. That design turned subgroup diagnostics into a first-class development signal, and the hosts said so explicitly [claim:approach-02]. It was a kernels-only, two-stage competition with USD 65,000 in prizes, 2,634 teams, and 4,377 submissions [claim:lifecycle-01]. This is an advanced text case: transformer ensembles dominate the documented top-ten approaches [claim:approach-01], while the loss-design question — metric-approximating bias losses versus plain-loss ensembling — remains genuinely open in the evidence [claim:lesson-01].

**Coverage:** reviewed. Two solution records are registered — ods.ai (1st) and vecxoz (5th) — each backed by its own write-up (ods.ai also by its team's conference slides), plus two further top-ten write-ups (7th and 10th) registered as sources and discussed in the Approaches section, four official competition pages, a 2019 Wayback snapshot of the host posts, the meta-Kaggle inventory row, and the metric paper. Official pages and write-ups were inspected through a rendering proxy on 2026-12-04. The final leaderboard capture is partial (ranks 1–6 missing), so first place is author-reported [claim:leaderboard-01].

## Suggested first experiment — editorial inference

On a fixed local split of an authorized subset of the training comments, build one lightweight text baseline (such as TF-IDF with logistic regression or a small single-fold classifier) and evaluate the official composite Jigsaw Bias AUC alongside its four components — overall ROC AUC and the `p = -5` generalized means of Subgroup, BPSN, and BNSP AUC across the nine evaluated identity columns [claim:metric-01] [claim:data-02]. Then run a single isolated comparison on the same split and budget: plain binary cross-entropy versus subgroup/BPSN/BNSP-weighted cross-entropy [claim:approach-02] [claim:approach-03]. Record overall AUC and the worst-performing identity slice separately, and stop before scaling to transformer ensembles once you know whether reweighting improves the power-mean terms or only shifts trade-offs across slices. This is an editorial design sketch grounded in the registered sources, not a reproduction, and implies no target score.

## Problem, data, and evaluation

The task is to recognize toxicity while minimizing unintended bias with respect to identity mentions, using a dataset labeled for identity mentions and a metric designed to measure unintended bias [claim:task-01]. The data is an archive of Civil Comments: about 2 million public comments from 2015–2017 on roughly 50 English-language news sites [claim:data-01]. Comment text is in `comment_text`; toxicity attributes (`target` and six subtypes) are fractional values representing the fraction of human raters, and evaluation treats `target >= 0.5` as toxic [claim:data-01]. Identity-mention labels cover only a subset: about 250,000 comments likely to contain identity references plus about 250,000 randomly selected comments, labeled via Figure Eight with up to 10 raters per comment [claim:data-02]. Only identities with more than 500 test examples are evaluated — nine in total: male, female, homosexual_gay_or_lesbian, christian, jewish, muslim, black, white, psychiatric_or_mental_illness [claim:data-02]. Identical text may carry different labels, so text alone does not determine the target [claim:data-03].

The metric is the composite described above [claim:metric-01]: Subgroup AUC restricts to comments mentioning an identity; BPSN AUC compares non-toxic identity-mentioning examples against toxic non-mentioning ones; BNSP AUC compares toxic identity-mentioning examples against non-toxic non-mentioning ones; each is computed per identity subgroup, aggregated with a generalized power mean at p = -5 to emphasize the worst-performing subgroups, and the final score averages the overall AUC with the three submetric means at 0.25 each. The metric is threshold-agnostic — it evaluates raw model scores — and the hosts describe it as similar to the Equality of Odds criteria, with the metric family documented in Borkan et al. (2019) [claim:metric-02].

The competition ran as a kernels-only, two-stage event: public leaderboard on the stage-1 test set, then finalists' kernels re-run on a withheld private test set, with final ranking by private leaderboard [claim:lifecycle-01]. Entry and team-merger deadline June 19, 2019; final submission deadline June 26, 2019 with up to 2 final submissions selected for re-scoring; kernel re-runs June 27 to July 10, 2019; deadlines at 11:59 PM UTC; prizes USD 65,000 across 10 places; maximum team size 5 and 5 submissions per day [claim:lifecycle-01]. The meta-Kaggle inventory's `deadline_at` (2019-07-18T19:35:00Z) does not match those dates and is reported as an unresolved discrepancy [claim:lifecycle-01]. On the partial leaderboard capture, 7th place "[DSI] kaggler-ja PPPAP" scored 0.94660 and 10th place "Harness the beasts" 0.94649; the 10th-place row is independently confirmed by that team's README [claim:leaderboard-01].

## Approaches

**ods.ai team (1st, author-reported).** The team trained BERT, XLNet, and GPT-2 models with custom heads and a bucket-sequencing collator, added auxiliary tasks predicting 15 binary labels (target, identities, toxicity subtypes), and stabilized training with SWA and checkpoint ensembling [View evidence](#evidence-solution-jigsaw-odsai-training-recipe-01). The distinctive move is the training objective: a custom "mimic" loss approximates the composite metric by masking per-example BCE into subgroup/BPSN/BNSP slices and aggregating them with a power mean (power = 5.0 in the published snippet) to penalize the worst-performing groups; their slides attribute an improvement "0.9441 => 0.9452" to this change without stating the split [View evidence](#evidence-solution-jigsaw-odsai-metric-approximation-01) [claim:approach-02]. The final submission was a rank average of 2x XLNet, 2x BERT, and GPT-2 medium [View evidence](#evidence-solution-jigsaw-odsai-final-system-01) [claim:approach-01]. Their slides also record the data as roughly 1.8M training and 97K test samples, with a slide phrase ("42 toxicity labels") that does not match the official column list [View evidence](#evidence-solution-jigsaw-odsai-reported-data-sizes-01).

**vecxoz (5th, author-reported).** Every model except the final LSTM was trained on raw text — no cleaning, preprocessing, or feature engineering — with a plain weighted sigmoid cross-entropy loss (BCEWithLogitsLoss) using target variants that include the six toxicity subtypes [View evidence](#evidence-solution-jigsaw-vecxoz-raw-text-01) [View evidence](#evidence-solution-jigsaw-vecxoz-loss-01) [claim:approach-03]. The final solution was a weighted average of nine models: six BERT variants (Base/Large, cased/uncased, plus WWM Large variants), a BiLSTM with FastText and GloVe embeddings, GPT-2 Large, and XLNet Large [View evidence](#evidence-solution-jigsaw-vecxoz-ensemble-01) [claim:approach-01]. The best single model, BERT Large Cased, reached public leaderboard 0.94482 [View evidence](#evidence-solution-jigsaw-vecxoz-single-model-score-01) [claim:approach-03]. No final private-LB score is reported [claim:approach-03].

**[DSI] kaggler-ja PPPAP (7th).** The team trained over 100 models (LSTMs, BERT Base/Large, GPT-2, XLNet, ELMo, ULMFit) and submitted a seven-model blend — LSTM, GPT-2, and five BERT variants, no XLNet [claim:approach-01]. Their loss is a weighted multi-task BCE whose per-example weights combine overall, subgroup, BPSN, and BNSP membership indicators over the nine evaluated identities, with the six toxicity subtypes as auxiliary labels [claim:approach-02]. Their write-up documents a long list of what did not work (see Unsuccessful approaches) [claim:failures-01].

**Harness the beasts (10th).** The team combined six further-pretrained BERT models (blended 0.25/0.15/0.2/0.2/0.12/0.08), 13 RNNs (averaged), and GPT-2 at final weights 0.88/0.06/0.06 [claim:approach-01]. Their multi-task loss — binarized-target BCE weighted 0.02 plus auxiliary-subtype BCE — was chosen after trying many alternatives: "We tried a lot of other loss functions to fit the metric, and this one worked best" [claim:approach-02]. Training details include sentence clipping (first 0.25·Lmax plus last 0.75·Lmax tokens, Lmax = 220), layerwise learning rates, Nvidia Apex, and a bucket sampler; one BERT-base epoch took about 2 hours on a single V100.

## Validation strategy

The only fully documented validation scheme among the four write-ups is vecxoz's: 95% of the training data for model training with the remaining 5% kept as a cold holdout (the final LSTM was trained on the full dataset), and ensemble weights decided by exhaustive search on that holdout with public-leaderboard tuning [View evidence](#evidence-solution-jigsaw-vecxoz-weight-search-01) [claim:approach-03]. The ods.ai team documents no validation split in the reviewed sources; their slides' 0.9441 → 0.9452 improvement figure does not name its split, so no score entry is registered for it [View evidence](#evidence-solution-jigsaw-odsai-metric-approximation-01). The 7th- and 10th-place write-ups describe their final blends without a documented local-validation protocol, and the 7th-place team's blend weights are explicitly left unexplained ("Well, don't ask :D"). Because the four teams used different splits and no shared local metric is documented, only the leaderboard scores are comparable across teams, and of those only two rows (7th, 10th) were captured in the registered leaderboard evidence [claim:leaderboard-01].

## Top-solution comparison

| Rank | Team | Score (basis) | Central moves |
| --- | --- | --- | --- |
| 1 | ods.ai team | no final score in capture; self-reported 1st on public and private [claim:leaderboard-01] | Custom heads + bucket collator; auxiliary tasks; metric-approximating mimic loss; SWA/checkpoint ensembling; rank average of 2x XLNet + 2x BERT + GPT-2 medium [claim:approach-01] [claim:approach-02] |
| 5 | vecxoz | best single model BERT Large Cased, public LB 0.94482 [claim:approach-03] | 9-model weighted average; raw text; plain weighted BCE with subtype targets; 95/5 cold holdout; exhaustive weight search [claim:approach-01] [claim:approach-03] |
| 7 | [DSI] kaggler-ja PPPAP | 0.94660 (official leaderboard capture) [claim:leaderboard-01] | Subgroup-weighted multi-task BCE; 7-model final blend (no XLNet); >100 models trained [claim:approach-01] [claim:approach-02] |
| 10 | Harness the beasts | 0.94649 (official leaderboard capture; team README) [claim:leaderboard-01] | 6 BERTs + GPT-2 + 13 RNNs; MTL loss (loss1·0.02 + loss2); clipping 0.25/0.75 at Lmax 220 [claim:approach-01] [claim:approach-02] |

The comparison is asymmetric by construction: only 7th and 10th have leaderboard-captured scores, 5th reports a public-LB single-model score, and 1st reports no score at all. Ranks 2–4, 6, and 8–9 are not registered here. Within these limits, the table shows that both metric-approximating losses (1st, 7th, 10th) and a plain-loss raw-text ensemble (5th) reached the top ten.

## Unsuccessful approaches

The 7th-place team's write-up is the only registered source with a systematic failure list: ELMo, ULMFit, XLNet, and BERT multi_cased as models; for the LSTM, exotic embeddings (lexvec, Probabilistic FastText, GN-GloVe, numberbatch), statistical features, and excessive preprocessing; for BERT, language-model pretraining on external data (Old Toxic, Quora) and excessive preprocessing [claim:failures-01]. The 10th-place team states they tried many other loss functions before their multi-task loss worked best, without naming the alternatives [claim:failures-01]. The 1st-place team's slides record ideas they did not adopt, credited to the 3rd-, 4th-, and 8th-place teams (negative down-sampling, an LSTM char-level model, multi-sample dropout) [claim:failures-01]. None of these is a general verdict on the named techniques: they are one team's trial history under this competition's constraints.

## Compute and reproducibility

The 10th-place solution is the only registered approach with public code: the GitHub repository thuwyh/Jigsaw-Unintended-Bias-in-Toxicity-Classification (created 2019-07-22, last pushed 2019-08-06) describes itself as the 10th-place solution and independently confirms the private score (0.94649) and rank. Its README warns that paths may need fixing after a repository rearrangement; the code was not executed during this review [claim:leaderboard-01]. Compute notes from the write-ups: vecxoz trained on P100 GPUs via Kaggle Kernels and V100 GPUs on GCP [View evidence](#evidence-solution-jigsaw-vecxoz-hardware-01); the 7th-place team used 1080 Ti, Titan X, multiple 2080 Ti, and V100 GPUs, with final-model inference around 5000 seconds; the 10th-place team reports about 2 hours per BERT-base epoch on a single V100. The ods.ai team published no code. No solution in this record was reproduced.

## Source coverage note

Four independent primary author groups are registered: the ods.ai team (write-up plus their own conference slides — one group, two artifacts; the author-observed 2026-12-07 re-fetch rendered the write-up's author block, YuryBolkonsky/bolkonsky, but independent same-day re-checks could not reproduce it), vecxoz (solo write-up), the [DSI] kaggler-ja PPPAP team (write-up; the author-observed 2026-12-07 re-fetch rendered its author block — Abhishek Thakur, pvd, atfujita, R0seNb1att — matching the leaderboard row's member link, but not independently reproduced), and thuwyh / Harness the beasts (write-up plus their GitHub repository; authorship corroborated by the repository description and README). Official sources: the overview, data, rules, and leaderboard pages, a 2019 Wayback snapshot carrying the host's Description/Evaluation/Timeline/Prizes posts, the meta-Kaggle inventory row (id 12500), and the Borkan et al. (2019) paper. The EliotAndres/kaggle-past-solutions index was used only to locate leads; its metric label ("Overall AUC") conflicts with the official definition and is not relied on. Not registered: the host's benchmark kernel (near-empty render), the 4th-place write-up (discussion 101927 rendered only page chrome), the 2nd/3rd/6th/8th/9th-place write-ups (not located during review), and the third-/fourth-/eighth-place ideas referenced on the ods.ai slides.

## Source limitations

- All Kaggle pages and write-ups were inspected on 2026-12-04 through the r.jina.ai rendering proxy; rendered pages omitted some interactive elements (author blocks, comment counts) at authoring time. The author-observed 2026-12-07 re-fetch rendered the 1st-place write-up's author block (YuryBolkonsky/bolkonsky, badge date Aug 10, 2019) and the 7th-place write-up's author block (Abhishek Thakur, pvd, atfujita, R0seNb1att), but independent same-day re-checks could not reproduce either block; authorship for those records remains carried on team names, thanked teammates, and (for 1st place) the team's slides, and is not independently verified from the write-up pages.
- The 2026-12-04 final leaderboard capture was partial: rows 7–49 rendered with gaps; rows 1–6 were missing, and medal icons in that capture appeared misaligned with rank numbers, so medals were not treated as evidence. First place rested on author self-reports at authoring time [claim:leaderboard-01]; the author-observed 2026-12-07 re-fetch rendered all 49 rows with medals aligned (rank 1 "[ods.ai] Toxiciology" 0.94734), but independent same-day re-checks could not reproduce ranks 1–6 — the top rows are intermittent and first place is not independently verified from the leaderboard.
- The live competition pages no longer rendered the host's Description/Evaluation posts at authoring time; those were registered from a 2019 Wayback snapshot, which predates the competition close. The author-observed 2026-12-07 re-fetch returned both host posts live (ROC-AUC, Subgroup/BPSN/BNSP AUC, generalized mean with p = -5), but independent same-day re-verification was not established; the Wayback snapshot remains the registered evidence path.
- The meta-Kaggle inventory deadline (2019-07-18T19:35:00Z) disagrees with the rules-page final submission deadline (2019-06-26) and the archived re-run window (ending 2019-07-10); no registered source explains the difference.
- The ods.ai slides' "42 toxicity labels" phrasing does not match the official column list, and their 0.9441 → 0.9452 improvement figure does not state its evaluation split.
- No solution was reproduced; the 10th-place repository was inspected but not executed. All scores except the two leaderboard-captured rows are author-reported.

## Bounded lesson

Under a composite bias-aware metric, the documented top teams either built training objectives that mirror the metric's bias structure — subgroup/BPSN/BNSP-masked losses at 1st, 7th, and 10th places — or trained plain losses on raw text with strong transformer ensembling, as 5th place did to public 0.94482 [claim:lesson-01]. The bounded lesson: bias-aware objectives and subgroup diagnostics were a widely used, host-recommended ingredient of top systems on this competition, but the evidence does not establish them as the isolated winning factor — no cross-team ablation exists, the four teams differed in ensembling and compute, and a plain-loss ensemble remained competitive [claim:lesson-01]. The lesson presumes a metric that penalizes per-subgroup failures (a p = -5 power mean does exactly that) and identity-mention annotations to define the subgroups; it does not transfer as a claim about any specific model family.

## Unresolved questions

- Which teams actually placed 1st–6th, and with what final private scores? The 2026-12-04 capture was missing those rows; the author-observed 2026-12-07 re-fetch rendered them (1 [ods.ai] Toxiciology 0.94734, 2 Limerobot 0.94720, 3 F.H.S.D.Y 0.94707, 4 COMBAT WOMBAT 0.94706, 5 vecxoz 0.94683, 6 yuval r 0.94678), but independent same-day re-checks could not reproduce them — the question remains open pending an independent render [claim:leaderboard-01].
- Why does the meta-Kaggle inventory deadline (2019-07-18T19:35:00Z) differ from the rules-page final submission deadline (2019-06-26) and the archived re-run window (ending 2019-07-10)? No registered source explains it [claim:lifecycle-01].
- On which split did the ods.ai team measure the 0.9441 → 0.9452 improvement from their mimic loss? The slides do not say [claim:approach-02].
- How much of the top-ten performance spread comes from bias-aware losses versus ensemble size and compute? No registered ablation isolates this; the 7th-place team's blend weights are explicitly unexplained.
- Who authored the 7th-place write-up? The 2026-12-04 rendered page showed no author handle; the author-observed 2026-12-07 re-fetch rendered an author block (Abhishek Thakur/abhishek, pvd/pvduy23, atfujita/atsunorifujita, R0seNb1att/frankrosenblatt), matching the leaderboard row's member link, but independent same-day re-checks could not reproduce it — authorship remains not independently verified.
- Related canonical practices are linked for reading: [metric difference anchoring](/practices/metric-difference-anchoring/) and [model comparison](/practices/model-comparison/). Evidence-registry integration specific to composite bias-aware metrics and subgroup diagnostics remains future work.