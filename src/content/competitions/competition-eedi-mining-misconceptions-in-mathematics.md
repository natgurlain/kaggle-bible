---
# Competition guide — see templates/competition.md and docs/content-model.md.
# Drafted 2026-12-06 by the author-eedi subagent; published after exact-head
# independent review per docs/editorial-workflow.md, with reviewer identity
# and date recorded in the frontmatter below.
schema_version: 1
id: competition-eedi-mining-misconceptions-in-mathematics
slug: eedi-mining-misconceptions-in-mathematics
status: published
title: "Eedi - Mining Misconceptions in Mathematics: synthetic data, staged reranking, and a runtime-weighted efficiency track"
summary: >-
  An evidence map of two documented winners of the Eedi misconception-retrieval
  competition: the 1st-place team scaled a retrieve-and-rerank pipeline through
  14B/32B/72B Qwen2.5 rankers trained on Claude-generated synthetic MCQs,
  teacher pseudo-labels, and distilled chain-of-thought, while the separate
  Efficiency Track winner kept a single 0.5B embedder and bought score with
  prefix caching and SLERP model merging under a runtime-weighted metric. The
  two tracks are ranked separately, so their scores and ranks are not
  comparable across tracks.
short_summary: "Eedi misconception retrieval: 14B–72B Qwen2.5 rerankers with synthetic MCQs versus a 0.5B embedder tuned for the efficiency track."
learning_card:
  outcome: "Explain how two winners of a misconception-retrieval competition optimized in opposite directions — one scaled staged LLM rerankers with synthetic data and distillation, the other minimized runtime with a 0.5B embedder and weight merging — and why their scores cannot be compared across tracks."
  prerequisites:
    - "Understand retrieve-and-rerank pipelines, embedding models, grouped cross-validation, and how leaderboard metrics can differ within one competition."
  actual_data_access:
    instructions: "For actual-data work, obtain authorized copies of train.csv, test.csv, misconception_mapping.csv, and sample_submission.csv from the official data page. Sign-in and rule acceptance are required, and the data is CC BY-NC 4.0 for non-commercial use. Competition data is not bundled. No executed project is published here."
    url: https://www.kaggle.com/competitions/eedi-mining-misconceptions-in-mathematics/data
reviewed_by: review-eedi subagent qwen4-35b-a3b (policy-named Claude Sonnet unavailable)
reviewed_at: '2026-12-06'
meta_kaggle_id: "82695"
kaggle_bible_completeness_level: 2
kaggle_bible_completeness_label: evidence-map
editorial_status: published
kaggle_slug: eedi-mining-misconceptions-in-mathematics
competition_url: "https://www.kaggle.com/competitions/eedi-mining-misconceptions-in-mathematics"
end_date: "2024-12-12"
coverage: reviewed
modalities:
  - text
tasks:
  - retrieval
  - ranking
dataset_characteristics:
  - grouped-entities
  - high-cardinality
  - small-labeled-set
  - external-data
metrics:
  - id: map-at-25
    name: "Mean Average Precision at 25 (MAP@25)"
    direction: maximize
    aggregation: >-
      Per observation, the precision at each cutoff position k up to min(n, 25)
      is summed, where n is the number of predictions for the observation;
      rel(k) is 1 when the rank-k item is the correct label. There is one
      correct label per observation, so there is no divisor term, and once the
      correct label has been scored, further predictions of it are skipped.
      Submissions list up to 25 space-delimited MisconceptionIds per
      QuestionId_Answer row. Winners are determined by private-leaderboard
      ranking of selected submissions.
    source_id: source-eedi-official-overview
  - id: efficiency-score
    name: "Efficiency Prize score (runtime-weighted MAP@25)"
    direction: minimize
    aggregation: >-
      Efficiency = MAP@25 / (Base - max MAP@25) + RuntimeSeconds / 32400,
      minimized, where Base is the score of the naive-prediction baseline
      submission and max MAP@25 is the maximum private-leaderboard MAP@25 of
      all submissions; RuntimeSeconds is the number of seconds the submission
      takes to be evaluated. Eligibility requires finalist selection, a
      private-leaderboard rank above the sample_submission.csv benchmark, and
      CPU-only execution. The efficiency track is ranked separately from the
      main leaderboard, and a submission may be eligible for both prize pools.
    source_id: source-eedi-official-overview
learning_goals:
  - "Recognize a retrieve-and-rerank task with a high-cardinality label space and a small labeled set, and see how synthetic data plus teacher distillation substitutes for labels."
  - "Choose a validation grouping that matches the generalization the task demands (construct-level, not question-level or subject-level), and read the validation/leaderboard gap as evidence for or against the split."
  - "Separate ablation gains that were measured on one track's metric from ranks earned on a second, runtime-weighted track's metric, and refuse to compare scores across tracks."
  - "Identify which moves are compute-span artifacts (multi-H100 training, 72B inference) and which are budget-agnostic (validation grouping, pseudo-labeling, weight merging)."
solution_ids:
  - solution-eedi-1st
  - solution-eedi-efficiency-1st
practice_ids:
  - practice-compute-planning
  - practice-submission-checks
source_ids:
  - source-eedi-official-overview
  - source-eedi-official-data
  - source-eedi-official-rules
  - source-eedi-official-leaderboard
  - source-eedi-meta-inventory
  - source-eedi-1st-writeup
  - source-eedi-1st-code
  - source-eedi-1st-inference-notebook
  - source-eedi-efficiency-writeup
  - source-eedi-efficiency-notebook
  - source-eedi-efficiency-lb-notebook
claims:
  - id: task-01
    statement: >-
      Eedi - Mining Misconceptions in Mathematics (Kaggle id 82695, September
      12 - December 12, 2024) asks participants to predict the affinity between
      misconceptions and incorrect answers (distractors) in multiple-choice
      math questions: each Diagnostic Question has one correct answer and three
      distractors, each distractor is crafted to capture a specific
      misconception, and the model's job is to suggest candidate
      misconceptions for the distractors so expert teachers can tag them more
      easily. The stated goal includes generalizing to new, emerging
      misconceptions, and the hosts note that initial pre-trained-LM efforts
      had been unsuccessful, likely due to the complexity of the mathematical
      content.
    kind: source-reported
    evidence:
      - source_id: source-eedi-official-overview
        locator: "Overview and Description sections"
        support_summary: >-
          The overview frames the task as predicting misconception-distractor
          affinity, states the generalization goal, and records the hosts'
          failed pre-trained-LM efforts.
      - source_id: source-eedi-official-data
        locator: "Dataset Description section"
        support_summary: >-
          The data page describes Diagnostic Questions (one correct answer,
          three misconception-linked distractors) and constructs.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official competition framing, 2024 edition."
    limitations: "Does not certify current data availability or any historical score."
  - id: metric-01
    statement: >-
      The main metric is MAP@25, maximized: for each observation the precision
      at each cutoff position k up to min(n, 25) is summed, with rel(k) = 1
      when the rank-k prediction is the correct label; because there is one
      correct label per observation there is no divisor term, and once the
      correct label is scored, further predictions of it are skipped. Each
      submission row is a QuestionId_Answer (question plus one incorrect
      answer) with up to 25 space-delimited MisconceptionIds.
    kind: source-reported
    evidence:
      - source_id: source-eedi-official-overview
        locator: "Evaluation and Submission File sections"
        support_summary: >-
          The overview gives the MAP@25 formula, the single-correct-label
          convention, and the 25-prediction submission format.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official evaluation description."
    limitations: "Winners are determined by private-leaderboard ranking of selected submissions; the formula wording is quoted as printed."
  - id: efficiency-metric-01
    statement: >-
      The competition ran a separate Efficiency Prize track: eligible
      submissions must be among the team's selected (or auto-selected)
      finalists, be ranked on the private leaderboard above the
      sample_submission.csv benchmark, and run CPU-only (no GPU). Their score,
      to be minimized, is Efficiency = MAP@25 / (Base - max MAP@25) +
      RuntimeSeconds / 32400, where Base is the naive-baseline submission's
      score and max MAP@25 is the best private-leaderboard MAP@25 among all
      submissions. The efficiency prizes ($12,000/$8,000/$5,000) are separate
      from the leaderboard prizes ($12,000/$8,000/$5,000/$5,000), and winning
      one does not preclude winning the other. Standings were published in a
      dedicated Efficiency Leaderboard notebook that shows ranks (not scores)
      while the competition is active.
    kind: source-reported
    evidence:
      - source_id: source-eedi-official-overview
        locator: "Prizes and Efficiency Prize Evaluation sections"
        support_summary: >-
          The overview defines the efficiency formula, the eligibility
          conditions, the separate prize pools, and the Efficiency Leaderboard
          notebook.
      - source_id: source-eedi-official-rules
        locator: "Competition-specific terms (Efficiency Prizes clause)"
        support_summary: >-
          The rules state the efficiency prizes are awarded per the overview's
          parameters and that winning a leaderboard prize does not preclude an
          efficiency prize.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official evaluation description, 2024 edition."
    limitations: >-
      The formula is quoted as printed on the overview page; the sources do
      not further explain the denominator's sign convention.
  - id: data-01
    statement: >-
      The data comprises train.csv, test.csv, misconception_mapping.csv (maps
      MisconceptionId to MisconceptionName), and sample_submission.csv. Fields
      include QuestionId, ConstructId, ConstructName, CorrectAnswer, SubjectId,
      SubjectName, QuestionText, Answer[A-D]Text, and Misconception[A-D]Id as
      the ground-truth labels to predict; question and answer text was
      extracted from original images via a human-in-the-loop OCR process. The
      hidden test set has approximately 1,000 questions, and the Data Explorer
      reports 911.34 kB across 4 files and 29 columns.
    kind: source-reported
    evidence:
      - source_id: source-eedi-official-data
        locator: "Dataset Description, File and Field Information, and Data Explorer sections"
        support_summary: >-
          The data page lists the files and fields, the OCR provenance, the
          ~1,000-question hidden test, and the size summary.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official data description at access time."
    limitations: "Row counts and the total number of distinct misconceptions are not shown on the rendered page."
  - id: code-requirements-01
    statement: >-
      This is a Code Competition: submissions must be made through notebooks
      with a runtime of at most 9 hours on CPU or GPU, internet access is
      disabled during submission runs, freely and publicly available external
      data (including pre-trained models) is allowed, and the submission file
      must be named submission.csv.
    kind: source-reported
    evidence:
      - source_id: source-eedi-official-overview
        locator: "Code Requirements section"
        support_summary: >-
          The overview lists the notebook-only, 9-hour, no-internet, and
          external-data conditions.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official competition rules."
    limitations: "Runtime accounting details (e.g., what counts toward the 9-hour limit) are not further specified on the inspected page."
  - id: rules-01
    statement: >-
      The competition was hosted by Vanderbilt University with The Learning
      Agency Lab as sponsor (Eedi, Vanderbilt, and The Learning Agency Lab
      collaborated with Kaggle). Teams were limited to 5 members, participants
      could submit 5 entries per day with up to 3 final submissions selected
      for judging, and the timeline closed with the team-merger deadline on
      December 5, 2024 and the final-submission deadline on December 12, 2024.
      Winners grant an MIT license over model code; the data and trained model
      weights are CC BY-NC 4.0.
    kind: source-reported
    evidence:
      - source_id: source-eedi-official-rules
        locator: "Team Limits, Submission Limits, and Competition-specific terms"
        support_summary: >-
          The rules state the team-size and submission caps, the host and
          sponsor, and the MIT/CC BY-NC 4.0 licensing.
      - source_id: source-eedi-official-overview
        locator: "Timeline and Acknowledgments sections"
        support_summary: >-
          The overview gives the deadline dates and the Eedi/Vanderbilt/
          Learning Agency Lab collaboration.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official rules at access time."
    limitations: "The general Kaggle rules body was rendered but not needed for the claims registered here."
  - id: participation-01
    statement: >-
      Participation was large: the meta-Kaggle inventory records 1,446 teams,
      1,902 competitors, and 41,411 submissions for a USD 55,000 prize pool
      across 4 prizes, matching the overview page's participation widgets
      (which additionally report 7,941 entrants).
    kind: source-reported
    evidence:
      - source_id: source-eedi-meta-inventory
        locator: "Inventory row id=82695 (meta-Kaggle version 2322, snapshot 2026-09-22)"
        support_summary: >-
          The inventory row carries the team, competitor, submission, prize,
          and metric fields.
      - source_id: source-eedi-official-overview
        locator: "Participation widgets"
        support_summary: >-
          The overview page shows 7,941 entrants, 1,902 participants, 1,446
          teams, and 41,411 submissions.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Inventory snapshot predates this guide; counts are as of 2026-09-22."
    limitations: "The inventory does not carry the entrant figure."
  - id: leaderboard-01
    statement: >-
      On the final private main leaderboard, rank 1 was team MTH 101 with MAP@25
      0.63881 (gold), and rank 33 was Dipam Chakraborty with 0.52670 (silver);
      the rank-33 row links to the author's Efficiency Track 1st place write-up.
      The rank-7 team's write-up slug ("private-7th-public-2nd-place") is the
      only direct evidence in the inspected sources of a large public-to-
      private rank shift. The 2026-12-06 rendered snapshot dropped some rows
      (including the rank-2 entry), so it was not a complete roster; the
      author-observed 2026-12-07 re-fetch rendered the rank-2 row (CQYR 0.60480,
      255 entries) and the ~72% private-split banner, but independent same-day
      re-verification was not established (Kaggle renders are intermittent),
      so these are author-observed, and the roster is still partial (rank 44
      and rows beyond ~48 absent in that observation).
    kind: source-reported
    evidence:
      - source_id: source-eedi-official-leaderboard
        locator: "Final leaderboard rows (rank 1 MTH 101 0.63881; rank 7 slug; rank 33 Dipam Chakraborty 0.52670; rank 2 CQYR 0.60480 author-observed on the 2026-12-07 re-fetch)"
        support_summary: >-
          The 2026-12-06 snapshot carries these rows and write-up links; the
          author-observed 2026-12-07 re-fetch added the rank-2 row (CQYR
          0.60480) and the ~72% private-split banner (not independently
          re-verified).
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Rendered snapshot inspected 2026-12-06; author-observed re-fetch 2026-12-07."
    limitations: "Some rows did not render in the 2026-12-06 snapshot; rank 44 and rows beyond ~48 remained absent in the author-observed 2026-12-07 re-fetch; per-team public scores are not shown on this page."
  - id: approach-contrast-01
    statement: >-
      The two documented winners optimized in opposite directions because the
      competition has two separately ranked tracks. The main-track winner
      (MTH 101) scaled models and training data — a staged 14B/32B/72B
      Qwen2.5 rerank chain over ~10.6k synthetic MCQs, teacher pseudo-labels,
      and distilled chain-of-thought — to maximize MAP@25 (0.63881 private).
      The Efficiency Track winner (Dipam Chakraborty) kept a single
      Qwen2.5-0.5B embedder and bought score with prefix caching and SLERP
      weight merging under a runtime-weighted metric (private MAP@25 0.32362
      in a 74-second CPU run). Both are transformer-based
      retrieve-and-rerank pipelines over the same misconception pool, but one
      spends compute to raise score and the other spends merging effort to
      hold runtime down.
    kind: editorial-inference
    evidence:
      - source_id: source-eedi-1st-writeup
        locator: "Sections 3 Pipeline, 4 Data, 6.1-6.3 Ablations"
        support_summary: >-
          The main-track winner's pipeline, synthetic data, and ablation chain.
      - source_id: source-eedi-efficiency-writeup
        locator: "Efficiency Track Time/Score Tradeoff; Main idea - Model merging"
        support_summary: >-
          The efficiency winner's runtime-first design and merging strategy.
      - source_id: source-eedi-official-leaderboard
        locator: "Rank 1 and rank 33 rows"
        support_summary: >-
          Both authors' official main-track scores.
    supports_claim_refs:
      - "solution-eedi-1st#approach-01"
      - "solution-eedi-efficiency-1st#approach-01"
    reproduction_ids: []
    conditions: >-
      Holds for the two reviewed winners only; other top teams' approaches were
      not registered here.
    limitations: >-
      The contrast is an editorial reading of two author write-ups, not a
      controlled comparison; the efficiency winner's track rank is
      author-reported and its final efficiency standings were unreadable.
  - id: validation-compare-01
    statement: >-
      Validation protocols differ between the documented winners and are not
      comparable across teams. The main-track winner rejected a QuestionId
      split as too optimistic and SubjectId grouping as too pessimistic,
      settling on GroupKFold on ConstructId (narrow validation/leaderboard
      gap, correlation up to ~0.62), with synthetic data always in training
      (fold 99) and final models full-fit. The efficiency winner documents no
      fold protocol for the efficiency submission and warns that tuning the
      merge schedule against CV/public-LB curves overfit CV (best private LB
      from 3 merges while curves improved through 4). Because both teams'
      training scopes include large synthetic datasets generated with
      overlapping methods (and partly overlapping source data), cross-team CV
      comparisons may be contaminated.
    kind: editorial-inference
    evidence:
      - source_id: source-eedi-1st-writeup
        locator: "Section 5 Train-Validation Split"
        support_summary: >-
          The main-track winner's split comparison and fold protocol.
      - source_id: source-eedi-efficiency-writeup
        locator: "Main idea - Model merging (caveats)"
        support_summary: >-
          The efficiency winner's merge-curve tuning and CV-overfitting warning.
    supports_claim_refs:
      - "solution-eedi-1st#validation-01"
      - "solution-eedi-efficiency-1st#caveats-01"
    reproduction_ids: []
    conditions: >-
      Applies to the reviewed sources only; no third team's protocol was
      registered here.
    limitations: >-
      The contamination concern is a structural risk noted by this guide, not
      a measured effect; neither write-up quantifies overlap between teams'
      synthetic data.
  - id: score-comparability-01
    statement: >-
      Scores are comparable only within a track. The main-track winner's 0.63881
      and the efficiency winner's 0.32362 are both MAP@25-scale values, but
      the efficiency submission is ranked by a separate runtime-weighted
      metric on CPU-only finalists, so its low MAP@25 does not indicate a weak
      system — the same author's main-track entry scored 0.52670 (rank 33).
      Public and private values also diverge materially for documented
      submissions (the main-track winner's encoder-only system scored 0.524
      public vs 0.475 private; the rank-7 team's write-up slug records a
      public-2nd to private-7th shift), so cross-team comparisons should rely
      on private values and documented CV protocols rather than public-LB
      positions.
    kind: editorial-inference
    evidence:
      - source_id: source-eedi-1st-writeup
        locator: "Section 6 Retrievers (encoder-only public/private scores)"
        support_summary: >-
          The 0.524 public / 0.475 private encoder-only pair.
      - source_id: source-eedi-efficiency-notebook
        locator: "Notebook metadata (Private Score 0.32362)"
        support_summary: >-
          The efficiency submission's private MAP@25.
      - source_id: source-eedi-official-leaderboard
        locator: "Rank 33 row and rank-7 write-up slug"
        support_summary: >-
          The same author's main-track score and the public/private shift evidence.
    supports_claim_refs:
      - "solution-eedi-1st#encoder-only-01"
      - "solution-eedi-efficiency-1st#score-01"
    reproduction_ids: []
    conditions: >-
      Comparability caveat for any reading of this competition's numbers.
    limitations: >-
      The reviewed sources do not document public/private rank movement beyond
      the rank-7 slug; the efficiency winner's final efficiency-score value is
      not reported in the inspected sources.
  - id: lesson-01
    statement: >-
      Bounded lesson: for a small-labeled-set retrieval/ranking task with a
      high-cardinality label space, the documented winners show three
      transferable moves — (a) group validation by the unit the generalization
      must survive (construct-level grouping beat question-level and
      subject-level splits for the main-track winner), (b) substitute
      curated synthetic data plus teacher distillation for missing labels
      (the main-track winner's largest single ablation gain, +0.044 private,
      came from teacher pseudo-labeling), and (c) when a metric is
      runtime-weighted, merging independently trained weights is a
      zero-runtime score lever (the efficiency winner's merging gained
      +0.025 public with two models). The moves are bounded by the compute
      span of the evidence: (b) and the main-track chain depend on frontier-LLM
      API access and multi-H100 training, while (a) and (c) are budget-agnostic
      in principle.
    kind: editorial-inference
    evidence:
      - source_id: source-eedi-1st-writeup
        locator: "Sections 5, 6.1 (split comparison, ablation chain)"
        support_summary: >-
          The validation-grouping result and the pseudo-labeling gain.
      - source_id: source-eedi-efficiency-writeup
        locator: "Main idea - Model merging"
        support_summary: >-
          The two-model merging gain and the runtime-weighted context.
    supports_claim_refs:
      - "solution-eedi-1st#validation-01"
      - "solution-eedi-1st#ablation-distillation-01"
      - "solution-eedi-efficiency-1st#merging-01"
    reproduction_ids: []
    conditions: >-
      Inferred from two author write-ups on one competition; not a controlled
      result.
    limitations: >-
      The ablation numbers are author-reported private/public leaderboard
      values; nothing here reproduces them, and the moves' sizes will not
      transfer automatically to other tasks or budgets.
  - id: first-experiment-01
    statement: >-
      Suggested first experiment (editorial inference): before any model work,
      split a small authorized sample of the labeled MCQs under two grouping
      schemes — GroupKFold on ConstructId and a QuestionId-based split — train
      one small retriever or ranking baseline under each, and compare
      fold-to-fold MAP@25 variance and the validation/leaderboard gap; stop
      when the construct-grouped fold variance stabilizes. This mirrors the
      main-track winner's reported split comparison and is a design sketch,
      not a reproduction; it presumes the misconception labels are available
      and does not fit the winning compute budget unless measured.
    kind: editorial-inference
    evidence:
      - source_id: source-eedi-1st-writeup
        locator: "Section 5 Train-Validation Split"
        support_summary: >-
          The reported failure of QuestionId and SubjectId splits and the
          success of ConstructId grouping.
    supports_claim_refs:
      - "solution-eedi-1st#validation-01"
    reproduction_ids: []
    conditions: >-
      A starting protocol for practitioners in this niche; assumes access to
      the competition data under its CC BY-NC 4.0 terms.
    limitations: >-
      The variance-stabilization stopping criterion is this guide's
      suggestion, not a sourced threshold; no winning score is implied.
  - id: gaps-01
    statement: >-
      Documented gaps: the official Efficiency Leaderboard notebook's standings
      table could not be read in the inspected snapshot (re-checked 2026-12-07:
      still client-rendered and absent), so the Efficiency Track 1st place rank
      rests on the author's write-up (author-report basis); only two of the
      leaderboard's teams (rank 1 and rank 33) have registered solution records
      here; the five members of the rank-1 team MTH 101 are not identified in
      the inspected sources; the final efficiency-score value of the
      efficiency-winning submission is not reported anywhere inspected; and all
      ablation deltas are author-reported, not reproduced.
    kind: editorial-inference
    evidence:
      - source_id: source-eedi-efficiency-lb-notebook
        locator: "Notebook snapshot (standings table not rendered on 2026-12-06 or the 2026-12-07 re-fetch; comments readable on 2026-12-06)"
        support_summary: >-
          The efficiency standings were unreadable; comments corroborate the
          track mechanics only.
      - source_id: source-eedi-official-leaderboard
        locator: "Rendered leaderboard snapshot"
        support_summary: >-
          Only rank 1 and rank 33 rows were used; other rows partially dropped.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "State of the inspected sources on 2026-12-06."
    limitations: "These gaps can be closed by future reviews; none blocks the registered claims."
---

## At a glance

Eedi - Mining Misconceptions in Mathematics (Kaggle id 82695, September 12 - December 12, 2024) asks for the top-25 misconceptions that explain each incorrect answer (distractor) in a multiple-choice math question, drawn from a pool of 2.5k+ misconceptions, evaluated by MAP@25 [claim:task-01][claim:metric-01]. The instructive part is the competition's dual structure: a main leaderboard for MAP@25 and a separate, CPU-only Efficiency Prize track ranked by a runtime-weighted score, which produced two winners who optimized in opposite directions [claim:efficiency-metric-01][claim:approach-contrast-01]. The 1st-place team (MTH 101) scaled a staged retrieve-and-rerank chain through 14B/32B/72B Qwen2.5 rankers trained on Claude-generated synthetic MCQs, teacher pseudo-labels, and distilled chain-of-thought, reaching 0.63881 private MAP@25 [claim:leaderboard-01]; the Efficiency Track winner (Dipam Chakraborty) kept a single Qwen2.5-0.5B embedder and bought score with prefix caching and SLERP weight merging, reaching 0.32362 private MAP@25 in a 74-second CPU run [claim:score-comparability-01]. A third transferable finding is methodological: the main-track winner's validation only became trustworthy after grouping by construct, rejecting question-level splits as too optimistic and subject-level grouping as too pessimistic [claim:validation-compare-01].

**Coverage:** reviewed. Two solution records are registered — the main-track 1st place (MTH 101) and the Efficiency Track 1st place (Dipam Chakraborty) — each backed by its own write-up; the main-track record is additionally backed by the author's MIT-licensed training repository and pinned inference notebook, and the efficiency record by the author's pinned inference notebook. Official overview, data, rules, and leaderboard tabs, the meta-Kaggle inventory row (id 82695), and the Efficiency Leaderboard notebook are also registered. Kaggle pages are JS-rendered and were inspected through the r.jina.ai rendering proxy on 2026-12-06; the GitHub repository was inspected as text at its pinned commit. Other leaderboard teams (ranks 2-32 and 34+, partially visible in the render) are not registered; the Efficiency Leaderboard's standings table did not render and is a documented gap [claim:gaps-01].

## Suggested first experiment — editorial inference

Before any model scaling on a similar small-labeled-set retrieval task, split a small authorized sample of labeled MCQs under two grouping schemes — `GroupKFold` on the semantic unit (`ConstructId`) and a `QuestionId`-based split — train one small retrieval or ranking baseline under each on the same budget, and compare fold-to-fold MAP@25 variance and the validation/leaderboard gap. Stop once the construct-grouped fold variance stabilizes, before investing in synthetic data generation or multi-stage rerankers. This mirrors the 1st-place team's reported split comparison [View evidence](#evidence-solution-eedi-1st-validation-01); it is a design sketch supported by [claim:first-experiment-01], not a reproduction or a promised score, and it presumes authorized access to the CC BY-NC 4.0 data.

## Problem, data, and evaluation

The prediction unit is the (question, incorrect answer) pair: each Diagnostic Question has one correct answer and three distractors, each distractor is crafted to capture a specific misconception, and each test row (a `QuestionId_Answer`) must list up to 25 space-delimited `MisconceptionId` predictions [claim:task-01][claim:data-01]. The data files are `train.csv`, `test.csv`, `misconception_mapping.csv` (misconception id to name), and `sample_submission.csv`; fields include question, construct, subject, correct-answer letter, OCR-extracted question and answer text, and the `Misconception[A-D]Id` labels to predict; question text was extracted from original images via a human-in-the-loop OCR process, and the hidden test set holds approximately 1,000 questions [claim:data-01]. This is a small-labeled-set, high-cardinality retrieval problem: the labeled training set is small (the 1st-place team reports 1.8k competition MCQs) while the label space is a pool of 2.5k+ misconceptions that is explicitly expected to include new, emerging ones [claim:task-01].

The main metric is MAP@25, maximized: precision at each cutoff position up to 25 is summed per observation, there is one correct label per observation (no divisor), and predictions of the correct label after it has been scored are skipped [claim:metric-01]. The second track is the Efficiency Prize: CPU-only finalist submissions that beat the sample-submission benchmark are ranked by a runtime-weighted score, Efficiency = MAP@25 / (Base - max MAP@25) + RuntimeSeconds / 32400, minimized, with standings published in a dedicated notebook that shows ranks rather than scores while the competition runs [claim:efficiency-metric-01]. The competition is a Code Competition: notebook submissions with at most 9 hours of CPU or GPU runtime, internet disabled during submission runs, and freely/publicly available external data and pre-trained models allowed [claim:code-requirements-01].

Rules and scale: Vanderbilt University hosted with The Learning Agency Lab as sponsor; teams were capped at 5, with 5 submissions per day and up to 3 final selections; winners grant an MIT license over model code while the data and trained weights are CC BY-NC 4.0 [claim:rules-01]. Participation reached 1,446 teams / 1,902 competitors / 41,411 submissions for a USD 55,000 total prize pool (7,941 entrants per the overview widgets): $30,000 across 4 leaderboard prizes plus $25,000 across 3 Efficiency Prizes [claim:participation-01].

## Approaches

**MTH 101 (main-track 1st).** The team built a four-step retrieve-and-rerank pipeline: retrieval kept the top 32 candidates plus up to 32 more above a dynamic similarity threshold; a fine-tuned Qwen2.5-14B pointwise ranker shortlisted top 8; a Qwen2.5-32B pointwise ranker narrowed to top 5; and a Qwen2.5-72B listwise ranker finalized the top 5, with the final 25 predictions assembled from the 72B's ranks 1-5, the 32B's ranks 6-8, and the 14B's ranks 9-25 [View evidence](#evidence-solution-eedi-1st-approach-01). Training data mixed 1.8k competition MCQs with ~10.6k synthetic MCQs generated in misconception co-occurrence clusters by Claude 3.5 Sonnet, curated by a GPT-4o LLM-as-judge (0-10), with external misconceptions deduplicated via string normalization and `thenlper/gte-base` similarity thresholds [View evidence](#evidence-solution-eedi-1st-data-synthetic-01). Chain-of-thought was distilled from Claude 3.5 Sonnet into fine-tuned Qwen2.5-Math-7B/14B/32B reasoners and added to 50% of ranker training inputs [View evidence](#evidence-solution-eedi-1st-cot-01). The retriever was a LoRA-tuned Qwen2.5-14B encoder selected for recall@32 over map@25 [View evidence](#evidence-solution-eedi-1st-retriever-01). The author's ablation chain on the private leaderboard runs 0.495 -> 0.531 (few-shot reference examples, +0.036) -> 0.575 (teacher pseudo-labels from two 72B models, +0.044) -> 0.596 (negatives per positive 16 -> 24 plus 2x synthetic data, +0.021) -> 0.615 (CoT in 50% of training, +0.019) -> 0.625 (32B pointwise ranker, +0.010) -> 0.638 (72B listwise ranker, +0.013), ending at the official 0.63881 [View evidence](#evidence-solution-eedi-1st-ablation-fewshot-01)[View evidence](#evidence-solution-eedi-1st-ablation-distillation-01)[View evidence](#evidence-solution-eedi-1st-ablation-negative-ratio-01)[View evidence](#evidence-solution-eedi-1st-ablation-cot-01)[View evidence](#evidence-solution-eedi-1st-ranker-32b-01)[View evidence](#evidence-solution-eedi-1st-ranker-72b-01)[View evidence](#evidence-solution-eedi-1st-final-result-01).

**Dipam Chakraborty (Efficiency Track 1st).** The author first reached ~0.27-0.29 private MAP@25 in ~30 minutes with a single ~400M-size embedding model trained on competition data plus synthetic data for missing concepts, then switched to a decoder-only Qwen2.5-0.5B-Instruct embedder so that prefix caching could reuse the question/subject/construct KV cache across the three answer choices of a question (~14 minutes), and cached misconception embeddings [View evidence](#evidence-solution-eedi-efficiency-1st-approach-01). The decisive move was model merging: the final submission SLERP-merged six full fine-tunes of Qwen2.5-0.5B-Instruct over four merge steps (using a hacked mergekit), with merging just two models raising the public leaderboard from 0.305 to 0.330 [View evidence](#evidence-solution-eedi-efficiency-1st-merging-01). The pinned notebook displays private MAP@25 0.32362 from a 74.0-second CPU run [View evidence](#evidence-solution-eedi-efficiency-1st-score-01). The author also documents his separate main-track entry (rank 33, 0.52670) — a 32B embedder plus 32B pointwise and listwise rerankers, all LoRA — which is registered inside the efficiency solution record for contrast only [View evidence](#evidence-solution-eedi-efficiency-1st-main-track-01).

The two approaches agree on the broad shape — embedder retrieval plus LLM reranking over the misconception pool — and differ on the decisive axis: the main-track winner spends compute to raise score (staged 14B/32B/72B rankers, synthetic data at scale, CoT distillation), while the efficiency winner spends merging effort to hold runtime down (one small embedder, prefix caching, weight merging). No two teams document the same validation protocol, so only within-track final leaderboard scores are directly comparable [claim:score-comparability-01].

## Validation strategy

The main-track winner's protocol is the most explicitly documented: five folds over the competition dataset, with a QuestionId-based split rejected as overly optimistic (large validation/leaderboard gap), GroupKFold on SubjectId rejected as overly pessimistic, and GroupKFold on ConstructId settled on for its narrow gap and correlation up to ~0.62 in the public-LB range; development trained folds 1-4 and validated fold 0, synthetic data was always in training (fold 99), and final models were full fits [View evidence](#evidence-solution-eedi-1st-validation-01). The efficiency winner documents no fold protocol for the efficiency submission; merge-schedule tuning was guided by CV and public-LB curves, and the author warns that this risks CV overfitting — CV and public LB kept improving through four merges while the best private LB came from three [View evidence](#evidence-solution-eedi-efficiency-1st-caveats-01).

These schemes are not directly comparable: the main-track CV number describes fold models under a construct-grouped split with synthetic data always present, while the efficiency submission's selection signal was merge-curve behavior on CV/public-LB with an undocumented fold structure, and its final models were not fold models at all. Cross-team CV comparisons are additionally at risk of contamination because both teams' training scopes include large synthetic datasets generated with overlapping methods [claim:validation-compare-01].

## Top-solution comparison

| Rank | Track | Team | Final private MAP@25 | Central moves |
| --- | --- | --- | --- | --- |
| 1 | Main leaderboard | MTH 101 | 0.63881 (official final private) | Staged 14B/32B/72B Qwen2.5 rerank chain; ~10.6k synthetic MCQs with GPT-4o-judge curation; teacher pseudo-labeling; CoT distillation; AutoAWQ quantization [claim:leaderboard-01] |
| 1 | Efficiency (author-reported) | Dipam Chakraborty | 0.32362 (pinned notebook; ranked by the separate runtime-weighted metric) | Single Qwen2.5-0.5B embedder; prefix/KV-cache reuse; cached misconception embeddings; SLERP merge of six fine-tunes [claim:score-comparability-01] |
| 33 | Main leaderboard | Dipam Chakraborty | 0.52670 (official final private) | 32B embedder + 32B pointwise/listwise rerankers, all LoRA (context row; same author as the efficiency winner) [claim:leaderboard-01] |

The 0.63881 and 0.52670 figures are leaderboard-verified private scores; the 0.32362 figure is the pinned efficiency notebook's displayed private score, and that submission's rank rests on the author's write-up because the efficiency standings table did not render (re-checked 2026-12-07: still absent) [claim:gaps-01]. Comparability caveats for any reading of these numbers [claim:score-comparability-01]:

- **Compute span.** The main-track winner trained on rented 2x H100 instances and serves 14B/32B/72B rankers (AWQ-quantized) in a 25-minute 2x T4 inference notebook; the efficiency winner's system is a 0.5B model that runs on CPU in about a minute. Neither score implies the other's budget is reachable [View evidence](#evidence-solution-eedi-1st-resources-training-01)[View evidence](#evidence-solution-eedi-efficiency-1st-resources-inference-01).
- **Separate metric.** The efficiency track is ranked by a minimized runtime-weighted score on CPU-only finalists, not by MAP@25; its ranks and prizes are independent of the main leaderboard, and a submission may be eligible for both [claim:efficiency-metric-01].
- **Public-to-private movement.** Documented divergences are material: the main-track winner's encoder-only system scored 0.524 public vs 0.475 private, and the rank-7 team's write-up slug records a public-2nd to private-7th shift; the rendered leaderboard shows no per-team public scores, so the full extent of the shift is not documented in the inspected sources [claim:score-comparability-01].
- **Synthetic-data contamination.** Both winners trained on large synthetic datasets (Claude-generated MCQs; GPT-4o judging/filtering in both cases), so cross-team CV or public-LB comparisons may reflect overlapping synthetic training scopes rather than method differences [claim:validation-compare-01].

## Decisive techniques and evidence

- **Grouped validation by construct (1st).** GroupKFold on ConstructId beat a QuestionId split (too optimistic) and SubjectId grouping (too pessimistic), yielding a narrow validation/leaderboard gap. Conditions: a semantic grouping column that matches the generalization target. Limitation: fold-level scores were not tabulated; only the gap/correlation characterization is reported [View evidence](#evidence-solution-eedi-1st-validation-01).
- **Curated synthetic data (1st).** Co-occurrence-clustered generation by Claude 3.5 Sonnet, GPT-4o LLM-as-judge curation (0-10), and gte-base dedup against existing misconceptions produced ~10.6k MCQs over 4,791 misconceptions. Conditions: frontier-LLM API access and an objective curation signal. Limitation: the generation prompts and clustering implementation were not independently audited [View evidence](#evidence-solution-eedi-1st-data-synthetic-01).
- **Teacher pseudo-labeling (1st).** Two 72B pointwise teachers fine-tuned on competition data only labeled the synthetic examples; retraining the 14B reranker on competition + pseudo-labeled data was the largest single ablation gain (+0.044 private). Conditions: teacher models strong enough on the domain. Limitation: author-reported; not reproduced [View evidence](#evidence-solution-eedi-1st-ablation-distillation-01).
- **CoT distillation (1st).** Thought processes distilled from Claude 3.5 Sonnet into Qwen2.5-Math reasoners, added to 50% of ranker training inputs (+0.019 private). Conditions: API access and a reasoner fine-tuning stage. Limitation: the 50/50 input mix is not ablated against 100% CoT [View evidence](#evidence-solution-eedi-1st-ablation-cot-01)[View evidence](#evidence-solution-eedi-1st-cot-01).
- **Staged ranker scaling (1st).** A 32B pointwise ranker (+0.010, validation 0.663 vs 0.646) and a 72B listwise finalizer (+0.013, validation MAP@5 0.661) each added gains; the 72B's candidate-position-bias TTA was not run for lack of time. Conditions: multi-H100 training and quantized inference. Limitation: author-reported; the position-bias mitigation remains untested [View evidence](#evidence-solution-eedi-1st-ranker-32b-01)[View evidence](#evidence-solution-eedi-1st-ranker-72b-01).
- **Few-shot reference examples (1st).** 0-2 reference misconception examples in training inputs (1-2 at inference) gave +0.036 private on the 14B ranker. Conditions: a pool of curated reference examples. Limitation: author-reported [View evidence](#evidence-solution-eedi-1st-ablation-fewshot-01).
- **Recall-first retriever selection (1st).** The author tracked map@25 and recall@32 but selected the high-recall 14B encoder over the best-map@25 encoder, because recall gates the whole pipeline; hard-negative mining and re-ranker-score distillation improved map@25 but not recall@32 [View evidence](#evidence-solution-eedi-1st-retriever-01).
- **Prefix caching for a decoder-only embedder (efficiency).** Qwen2.5-0.5B's shared question/subject/construct context across the three answer choices let the KV cache be reused, cutting reported runtime from ~30 minutes to ~14 minutes. Conditions: a decoder-only embedder and per-question scoring of all three distractors. Limitation: author-reported estimates; the pinned notebook's measured 74.0-second run is not reconciled with them [View evidence](#evidence-solution-eedi-efficiency-1st-approach-01).
- **SLERP weight merging (efficiency).** Merging six full fine-tunes of Qwen2.5-0.5B-Instruct over four merge steps; two models merged raised public LB 0.305 -> 0.330. Conditions: similarly performing full fine-tunes of one base. Limitation: the author warns merge-curve tuning overfit CV (best private from 3 merges) and states he "got a bit too lucky"; the artifact name (merge_0p5_r50_b64_3xslerp) versus the six-model description is not reconciled [View evidence](#evidence-solution-eedi-efficiency-1st-merging-01)[View evidence](#evidence-solution-eedi-efficiency-1st-caveats-01).
- **AWQ quantization with task-specific calibration (1st).** AutoAWQ with per-model calibration datasets mitigated quantization degradation; the calibration-impact results were image-only and not verifiable [View evidence](#evidence-solution-eedi-1st-quantization-01).

## Unsuccessful approaches

Documented attempts that did not help, as reported by the authors themselves:

- The 1st-place team's mergekit merging strategy (following "Continuous Fine-tuning Without Loss Using Lora and Mergekit") did not work for their rankers — notably, the efficiency-track winner used mergekit SLERP successfully on embedders, so this is a team- and stage-specific failure, not a verdict on merging [View evidence](#evidence-solution-eedi-1st-unsuccessful-mergekit-01).
- Qwen/QwQ-32B-Preview fine-tuned with the Qwen2.5-32B recipe produced worse results; no QwQ-specific tuning was attempted [View evidence](#evidence-solution-eedi-1st-unsuccessful-qwq-01).
- Four retriever variants failed: iterative hard-negative mining, cross-device negatives, same-SubjectId batching, and NV-Embed-v2-style bidirectional conversion [View evidence](#evidence-solution-eedi-1st-unsuccessful-retriever-01).
- The efficiency winner assessed a ~400M reranker as too slow for the track's time/score trade-off and smaller rerankers as not improving enough; a shared-model reranker was not implemented for lack of time, and OpenVINO CPU optimizations were not tried [View evidence](#evidence-solution-eedi-efficiency-1st-tradeoff-01).
- Post-competition, the efficiency winner found SLERP-merging 7B LoRA adapters (requiring merge_and_unload first) yielded only small gains over the 0.5B approach [View evidence](#evidence-solution-eedi-efficiency-1st-postcomp-01).

This list is not exhaustive: absence of a documented failure does not mean every experiment worked, and several documented limitations (the unrun 72B TTA, the unreadable efficiency standings) are gaps rather than failures.

## Compute and reproducibility

Compute configurations differ by an order of magnitude and are reported only partially. The main-track winner trained on rented vast.ai instances with 2x NVIDIA H100 (SMX 80GB or NVL 94GB), 256 GB RAM, in a pytorch 2.4.0 CUDA 12.4 Docker environment with accelerate DDP in bf16; the 32B pointwise ranker required the 2x H100 NVL setup; total GPU-hours and rental cost are not stated [View evidence](#evidence-solution-eedi-1st-resources-training-01). Its pinned inference notebook ran 25m 15s on 2x T4 GPUs with vLLM 0.6.3.post1 and AWQ-quantized models [View evidence](#evidence-solution-eedi-1st-resources-inference-01). The efficiency winner's training hardware, fold structure, and hyperparameters are undocumented in the write-up; the pinned notebook's measured run was 74.0 seconds on CPU [View evidence](#evidence-solution-eedi-efficiency-1st-resources-inference-01).

Code availability: the main-track winner published an MIT-licensed training repository (inspected as text at pinned commit ac1e00d on 2026-12-06; not executed; no data or weights downloaded) plus an Apache 2.0 pinned inference notebook whose cells were not readable. The efficiency winner published no standalone repository; the only code artifact is the Apache 2.0 pinned notebook, whose inputs include one dataset marked "[Dataset no longer available]" and one private dataset, so reproduction status is partial. No solution was reproduced. Data access is restricted: the competition data and trained model weights are CC BY-NC 4.0 for non-commercial use, and winner model code carries an MIT license [claim:rules-01].

## Bounded lesson

The bounded lesson [claim:lesson-01]: for a small-labeled-set retrieval/ranking task with a high-cardinality label space, the documented winners show three transferable moves — (a) group validation by the unit the generalization must survive, (b) substitute curated synthetic data plus teacher distillation for missing labels, and (c) when the metric is runtime-weighted, treat weight merging as a zero-runtime score lever. A participant could test (a) and (c) cheaply at small scale before committing to the 1st-place compute budget; a disconfirming experiment for (b) is to train the same ranker with and without pseudo-labeled synthetic data and check whether the reported +0.044 private gain replicates on a different split.

The lesson is bounded: (b) and the main-track chain depend on frontier-LLM API access (Claude 3.5 Sonnet generation and curation, GPT-4o judging) and multi-H100 training, so their reported sizes will not transfer to smaller budgets automatically; (a) and (c) are budget-agnostic in principle but their measured gains come from two author write-ups whose numbers were not reproduced; and the efficiency winner's merge gains carry an explicit CV-overfitting warning from the author. Competition-specific ingredients — the specific Qwen2.5 backbones, the gte-base dedup thresholds, the 0.995/0.95 similarity cut-offs, the exact merge schedule — are implementation details, not transferable methods. Related canonical practices are linked for reading: [compute planning](/practices/compute-resource-planning/) and [submission checks](/practices/submission-checks/). Deeper evidence-registry integration for grouped cross-validation on high-cardinality retrieval spaces remains future work.

## Sources, gaps, and corrections

Registered sources (all inspected 2026-12-06): the official [overview](https://www.kaggle.com/competitions/eedi-mining-misconceptions-in-mathematics/overview), [data](https://www.kaggle.com/competitions/eedi-mining-misconceptions-in-mathematics/data), [rules](https://www.kaggle.com/competitions/eedi-mining-misconceptions-in-mathematics/rules), and [leaderboard](https://www.kaggle.com/competitions/eedi-mining-misconceptions-in-mathematics/leaderboard) pages and the meta-Kaggle inventory row (id 82695, version 2322) — all `accessible`, content reviewed; the [1st-place write-up](https://www.kaggle.com/competitions/eedi-mining-misconceptions-in-mathematics/writeups/mth-101-1st-place-detailed-solution), the [1st-place training repository](https://github.com/rbiswasfc/eedi-mining-misconceptions) (MIT, pinned commit ac1e00d), and the [1st-place pinned inference notebook](https://www.kaggle.com/code/conjuring92/eedi-a2-pipeline?scriptVersionId=211785645) — all `accessible`; the [Efficiency Track write-up](https://www.kaggle.com/competitions/eedi-mining-misconceptions-in-mathematics/writeups/dipam-chakraborty-efficiency-track-1st-place-solut), the [efficiency pinned notebook](https://www.kaggle.com/code/dipamc77/qwen0-5-sentence-model?scriptVersionId=212466703), and the [Efficiency Leaderboard notebook](https://www.kaggle.com/code/inversion/eedi-efficiency-lb) — all `accessible`. Kaggle pages are JS-rendered and were read through the r.jina.ai rendering proxy; the GitHub repository was read via the GitHub API and raw.githubusercontent.com.

### Gaps and unresolved questions

- The Efficiency Leaderboard notebook's standings table did not render in the 2026-12-06 snapshot (re-checked 2026-12-07: still client-rendered and absent), so the Efficiency Track 1st place rank is author-reported and the final efficiency-score values are unknown; the notebook's readable comments (2026-12-06) corroborate the track mechanics only [claim:gaps-01].
- Only two of the leaderboard's teams have registered solution records; ranks 2-32 and 34+ are unregistered. The 2026-12-06 rendered leaderboard dropped some rows (including the rank-2 entry); the author-observed 2026-12-07 re-fetch rendered the rank-2 row (CQYR 0.60480, 255 entries), but independent same-day re-verification was not established, and rank 44 and rows beyond ~48 remained absent in that observation.
- The five members of the rank-1 team MTH 101 are not identified in the inspected sources; the write-up is single-authored in voice.
- The efficiency notebook's 74.0-second measured run is not reconciled with the write-up's ~30-minute / ~14-minute runtime figures, and the model artifact name (merge_0p5_r50_b64_3xslerp) is not reconciled with the write-up's six-model / four-step merge description.
- The efficiency winner's synthetic-data generation protocol ("good quality synthetic data on missing concepts") is referenced without detail, and its training hardware and fold structure are undocumented.
- All ablation deltas (0.495 -> 0.638 private chain; 0.305 -> 0.330 public merge gain) are author-reported; nothing in this guide reproduces them.
- The official efficiency formula is quoted as printed; the sources do not explain the denominator's sign convention.

This record was published after exact-head independent review per docs/editorial-workflow.md; the reviewer identity and date are recorded in the frontmatter. No material corrections are known.