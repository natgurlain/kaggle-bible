---
schema_version: 1
id: competition-porto-seguro-safe-driver-prediction
meta_kaggle_id: '7082'
slug: porto-seguro-safe-driver-prediction
status: published
title: "Porto Seguro's Safe Driver Prediction"
summary: "A full guide to the three inspected top-three solution reports for this anonymized, imbalanced claim-prediction competition: calc-feature removal, representation learning versus categorical embeddings, and simple averaging over nonlinear stacking, with every score labeled by split and source."
short_summary: "Three Porto Seguro claim-prediction reports covering calc-feature removal, autoencoders vs embeddings, and simple averaging."
learning_goals:
  - Practice fixed-split validation on an anonymized, imbalanced tabular problem.
  - Compare how three top teams handle calc features, categorical encoding, and ensembling.
  - Separate author-reported component scores from official final leaderboard scores.
learning_card:
  outcome: "Compare calc-feature removal, categorical encoding, and simple-averaging ensembling across three top-three reports without treating incompatible validation protocols as interchangeable."
  prerequisites:
    - "Read an anonymized tabular table with a binary target and explain why an ordering-only metric such as Normalized Gini ignores prediction magnitude."
  actual_data_access:
    instructions: "For actual-data work, obtain authorized train and test files from the official data page after accepting the competition rules. Sign-in may be required. Competition data is not bundled; no executed project is published here."
    url: https://www.kaggle.com/competitions/porto-seguro-safe-driver-prediction/data
reviewed_by: review-practice-porto subagent qwen4-35b-a3b (policy-named Claude Sonnet unavailable)
reviewed_at: '2026-12-06'
kaggle_bible_completeness_level: 3
kaggle_bible_completeness_label: full-guide
editorial_status: published
kaggle_slug: porto-seguro-safe-driver-prediction
competition_url: https://www.kaggle.com/competitions/porto-seguro-safe-driver-prediction
end_date: '2017-11-29'
coverage: reviewed
modalities:
  - tabular
tasks:
  - binary-classification
dataset_characteristics:
  - imbalanced
metrics:
  - id: normalized-gini
    name: Normalized Gini Coefficient
    direction: maximize
    aggregation: "Kaggle leaderboard Normalized Gini Coefficient; predictions used only for ordering, normalized by the theoretical maximum (1 - frac_pos) / 2 so the maximum score is 1"
    source_id: source-porto-seguro-official
solution_ids:
  - solution-porto-seguro-1st
  - solution-porto-seguro-2nd
  - solution-porto-seguro-3rd
practice_ids:
  - practice-metric-difference-anchoring
source_ids:
  - source-porto-seguro-official
  - source-porto-seguro-data
  - source-porto-seguro-rules
  - source-porto-seguro-leaderboard
  - source-porto-seguro-1st
  - source-porto-seguro-2nd
  - source-porto-seguro-3rd
  - source-porto-seguro-2nd-code
  - source-porto-seguro-discovery
claims:
  - id: task-01
    statement: "Porto Seguro's Safe Driver Prediction asks participants to predict the probability that an auto insurance policy holder will file a claim in the next year; each training row corresponds to a policy holder with a target column."
    kind: source-reported
    evidence:
      - source_id: source-porto-seguro-official
        locator: "Overview Description section"
        support_summary: "The official page challenges participants to build a model that predicts the probability that a driver will initiate an auto insurance claim in the next year."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official competition task statement."
    limitations: "It does not describe every data-use rule or establish any modeling result."
  - id: metric-01
    statement: "Submissions were evaluated with the Normalized Gini Coefficient, which uses predictions only for ordering and normalizes the Gini by the theoretical maximum (1 - frac_pos) / 2 so that the maximum score is 1; larger values are better."
    kind: source-reported
    evidence:
      - source_id: source-porto-seguro-official
        locator: "Evaluation / Scoring Metric section"
        support_summary: "The official evaluation text describes the ordering-based Gini computation, the theoretical maximum for the discrete calculation, and the normalization to a maximum of 1."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "This is the official leaderboard metric for the competition."
    limitations: "The official page does not publish the positive-class fraction (frac_pos), so the exact theoretical maximum for this dataset is not stated there."
  - id: data-01
    statement: "The data description tags feature groups by name (ind, reg, car, calc), marks binary features with the bin postfix and categorical features with cat, uses -1 to indicate a missing value, and provides train.csv, test.csv, and sample_submission.csv with 119 columns in total."
    kind: source-reported
    evidence:
      - source_id: source-porto-seguro-data
        locator: "Data Description and File descriptions sections; Data Explorer summary"
        support_summary: "The data tab describes the naming conventions, the -1 missing marker, the three files, and a 119-column / 3-file / 300.58 MB summary."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official data tab as rendered on 2026-12-04; dataset files were not downloaded."
    limitations: "The License section rendered empty, and the positive-class rate is not published on the data tab."
  - id: rules-submission-01
    statement: "The specific rules set no team-size limit, allow at most 5 submissions per day, and allow up to 2 final submissions for judging."
    kind: source-reported
    evidence:
      - source_id: source-porto-seguro-rules
        locator: "Section A (Specific Competition Rules): Team Limits and Submission Limits"
        support_summary: "Section A states 'No Limit' for teams and a maximum of 5 entries per day with up to 2 final submissions."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Historical rules text as rendered on 2026-12-04; this summary is not legal advice."
    limitations: "Other sections (eligibility, licensing, governing law) were rendered but are not summarized here."
  - id: rules-external-data-01
    statement: "Unless otherwise expressly stated on the competition website, participants may not use data other than the competition data."
    kind: source-reported
    evidence:
      - source_id: source-porto-seguro-rules
        locator: "General Rules section B.7.C (Non-Kaggle Data)"
        support_summary: "Section B.7.C states that unless otherwise expressly stated, you may not use data other than the Competition Data, including for validation."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Historical rules text as rendered on 2026-12-04."
    limitations: "Whether transductive use of test features (as in the first-place autoencoder) implicates this clause is not analyzed in the rules text and was not analyzed by the reviewed authors."
  - id: closed-01
    statement: "The competition closed with a final submission deadline of November 29, 2017, and final results were determined solely by private leaderboard ranking."
    kind: source-reported
    evidence:
      - source_id: source-porto-seguro-official
        locator: "Timeline section (Close Nov 29, 2017; Final submission deadline)"
        support_summary: "The official timeline lists the November 29, 2017 final submission deadline."
      - source_id: source-porto-seguro-rules
        locator: "General Rules section B.9 (Final Results)"
        support_summary: "Section B.9 states final results are determined solely based on ranking on the private leaderboard."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "The competition is closed; this is historical metadata."
    limitations: "The inventory snapshot records the same deadline; no post-competition changes are asserted."
  - id: prizes-01
    statement: "The prize pool was $25,000 with $12,000 for first, $8,000 for second, and $5,000 for third place."
    kind: source-reported
    evidence:
      - source_id: source-porto-seguro-official
        locator: "Prizes section and Prizes & Awards panel"
        support_summary: "The official page lists the three prize amounts and a $25,000 awards panel; the inventory snapshot records USD 25,000 with 3 prizes."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Historical prize terms as stated on the official page."
    limitations: "Prize payment terms were not reviewed beyond the rules text."
  - id: participation-01
    statement: "The official overview reports 16,556 entrants, 5,784 participants, 5,156 teams, and 93,568 submissions."
    kind: source-reported
    evidence:
      - source_id: source-porto-seguro-official
        locator: "Participation panel"
        support_summary: "The participation counts rendered on the overview match the inventory snapshot (5,156 teams, 5,784 competitors, 93,568 submissions)."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Counts as rendered on 2026-12-04."
    limitations: "Rendered counts can change over time; they are recorded as of the access date."
  - id: lb-top-01
    statement: "The rendered official leaderboard lists the second-place team 三个臭皮匠还是打不过诸葛亮 at private 0.29413 and third-place team utility at private 0.29271, each linking to its solution writeup."
    kind: source-reported
    evidence:
      - source_id: source-porto-seguro-leaderboard
        locator: "Rendered leaderboard rows 2 and 3"
        support_summary: "Row 2 shows 0.29413 with a writeup link; row 3 shows utility at 0.29271 with a writeup link."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Final private leaderboard as rendered twice through the r.jina.ai proxy on 2026-12-04."
    limitations: "Both captures began at rank 2; the rank-1 row was not present in either capture, so the first-place official score and team name are unconfirmed from this source."
  - id: calc-features-01
    statement: "All three reviewed top-three reports treat calc features as removable: the first-place author removed all *calc features, the third-place author greedily dropped all calc features, and the second-place team's released kernel excludes calc columns from its numeric feature list."
    kind: source-reported
    evidence:
      - source_id: source-porto-seguro-1st
        locator: "Feature engineering section ('I just removed *calc and added 1-hot on *cat')"
        support_summary: "The first-place author describes removing all calc features as his only feature engineering."
      - source_id: source-porto-seguro-3rd
        locator: "Post body item 1 (feature elimination)"
        support_summary: "The third-place author lists 'I dropped all of calc features' among greedily eliminated features."
      - source_id: source-porto-seguro-2nd-code
        locator: "num_features list comprehension ('cat' not in c and 'calc' not in c)"
        support_summary: "The released second-place NN kernel filters calc columns out of the numeric feature list."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Each report describes its own pipeline; the second-place kernel is the inspected code artifact, not the full team system."
    limitations: "None of the three publishes an isolated ablation of calc removal, so the gain attributable to this step alone is unmeasured here."
  - id: lesson-averaging-01
    statement: "Both the first-place and second-place reports state that nonlinear stacking failed and that simple or weighted averaging of component models was the ensembling choice that worked for them."
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - "solution-porto-seguro-1st#unsuccessful-01"
      - "solution-porto-seguro-2nd#unsuccessful-01"
    reproduction_ids: []
    conditions: "This synthesis holds only for the documented configurations of these two teams on this dataset; the third-place report uses a simple average as well but documents no stacking experiment."
    limitations: "Two agreements are not a law: other participants reported success with stacking-style combinations (for example Kele's 3XGB+1LGB+1CATBOOST+1NN+1RGF stack at private 0.292), and no shared validation exists to compare the options."
  - id: experiment-01
    statement: "A bounded first experiment is to compare a plain LightGBM baseline on raw features against the same LightGBM with calc features removed and cat features one-hot encoded, on one fixed stratified 5-fold split with a frozen seed, reporting per-fold Normalized Gini; stop if fold-to-fold variance swamps the difference."
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - "solution-porto-seguro-1st#validation-01"
      - "solution-porto-seguro-2nd#validation-01"
    reproduction_ids: []
    conditions: "This is an original bounded teaching design, not any author's implementation; it targets the calc-removal and encoding ingredients documented above."
    limitations: "It cannot establish the winning score, and random stratified splits do not reproduce the first-place author's unstratified protocol or the second-place team's multi-seed averaging."
  - id: gaps-01
    statement: "Known gaps: the rank-1 leaderboard row was not captured in the rendered fetches; no reviewed source reports hardware hours for the second- or third-place systems; the first place published no code; the second-place writeup and released kernel disagree on NN configuration; the positive-class rate is unpublished; and no result was reproduced."
    kind: editorial-inference
    evidence:
      - source_id: source-porto-seguro-leaderboard
        locator: "Rendered leaderboard captures (both fetches)"
        support_summary: "Both rendered captures began at rank 2, so the rank-1 row was never observed."
      - source_id: source-porto-seguro-1st
        locator: "Opening paragraph and attached-file note"
        support_summary: "The first-place author attaches only a model console log and publishes no code link."
      - source_id: source-porto-seguro-2nd
        locator: "Numbered recipe versus source-porto-seguro-2nd-code kernel body"
        support_summary: "The writeup's embedding dimension, dropout, and activation values differ from the released kernel's code."
      - source_id: source-porto-seguro-official
        locator: "Evaluation section"
        support_summary: "The official metric text defines frac_pos normalization but the page does not publish the positive-class rate."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Gaps as of the 2026-12-04 access date."
    limitations: "Later community corrections or archived revisions could close some gaps; none were found during this drafting pass."
---

# Porto Seguro's Safe Driver Prediction

## At a glance

Porto Seguro's Safe Driver Prediction (Kaggle id 7082) asks participants to estimate the probability that an auto insurance policy holder will file a claim in the next year, evaluated with the Normalized Gini Coefficient [claim:task-01] [claim:metric-01]. It is a classic anonymized, imbalanced tabular problem: 119 columns of policy, regional, vehicle, and calculator features with `-1` missing markers [claim:data-01]. Studying it shows how three top teams handled the same frozen dataset with very different toolboxes — unsupervised representation learning, embedding-based neural networks, and heavy regularization — while reporting scores on incompatible validation protocols.

Supported lessons visible in this full guide: all three reviewed reports drop or exclude the `calc` feature group [claim:calc-features-01]; the first- and second-place teams both report that nonlinear stacking failed and simple averaging worked [claim:lesson-averaging-01]; and no reviewed source documents a reproducible full pipeline.

**Coverage:** Level 3 / Full guide, published; source coverage reviewed on 2026-12-04. Inspected: the official overview, data tab, rules, and leaderboard, plus three independently authored top-three solution reports (first, second, third place) and the second-place team's released NN kernel. Not covered: the rank-1 leaderboard row (not captured in the rendered fetch), the second-place team's full final system, and any source beyond the top three.

**Suggested first experiment — editorial inference:** a plain LightGBM baseline versus the same model with `calc` features removed and `cat` features one-hot encoded, on one frozen stratified 5-fold split, per-fold Normalized Gini, stopping if fold variance swamps the difference [claim:experiment-01]. This is a teaching design, not a reproduction of any winning system.

## Problem, data, and evaluation

Each row is a policy holder; the target indicates whether a claim was filed [claim:task-01]. Feature names carry group prefixes (`ind`, `reg`, `car`, `calc`), `bin`/`cat` postfixes, and `-1` marks missing values [claim:data-01]. The official page does not publish the positive-class rate; the metric text normalizes by the theoretical maximum `(1 - frac_pos) / 2`, which is designed for a skewed positive class, but the exact fraction is not stated there [claim:metric-01]. Submissions were an `id,target` probability file.

The rules allowed at most 5 submissions per day and up to 2 final submissions, with no team-size limit [claim:rules-submission-01], and prohibited non-Kaggle data unless expressly stated otherwise [claim:rules-external-data-01]. The competition closed on November 29, 2017, and final results were determined solely by the private leaderboard [claim:closed-01]. Prizes totaled $25,000 ($12k/$8k/$5k) [claim:prizes-01]; the overview reports 16,556 entrants, 5,784 participants, 5,156 teams, and 93,568 submissions [claim:participation-01].

## Top-solution comparison

The future site generates the comparison table from `solution_ids`; during drafting, the underlying records are:

- **First place (author-reported; Michael Jahrer):** equal-weight blend of 6 models — 1 LightGBM on raw features plus 5 neural networks trained on denoising-autoencoder hidden activations — over a 221-feature set built only by removing `*calc` and one-hot-encoding `*cat`. Author-reported private Normalized Gini 0.2965 (0.2969 after adding bagged variants and a third-party script at weight 0.05). Rank basis: author's own label; the official rank-1 row was not captured. No code published.
- **Second place (official final private, 0.29413; team 三个臭皮匠还是打不过诸葛亮):** three-member team; the documented NN part uses feature interactions, categorical count features, cross-group XGBoost prediction features, group-by aggregation, and embedding layers. Released component kernels report private 0.29008 (NN) and 0.29124 (LightGBM), below the team final; the writeup and kernel disagree on NN details. GitHub code repository linked; not executed.
- **Third place (official final private, 0.29271; utility):** a deliberately simple average of one heavily regularized LightGBM and one sparsely-connected neural network over a greedily pruned feature space. No component scores or code published.

The three systems agree on removing `calc` features and on keeping ensembling simple, but they disagree on representation strategy (unsupervised pretraining versus learned embeddings versus plain regularization) and on whether categorical encoding should be one-hot or embedded. Their validation protocols differ (unstratified 5-fold, stratified 5-fold with 5 seeds, shuffled consecutive blocks with 4-8 seed runs), so CV numbers are not directly comparable across teams.

## Validation strategy

The first-place author used 5-fold CV with a fixed seed and no stratification, per-model random seeds, and fold-averaged test predictions (`solution-porto-seguro-1st#validation-01`). The second-place team's released kernel uses StratifiedKFold (5 folds, seed 218) repeated over 5 numpy seeds with rank-averaged predictions, and the team selected submissions by weighted-average local CV after nonlinear stacking failed (`solution-porto-seguro-2nd#validation-01`). The third-place author used 5-fold CV with a fixed seed on pre-shuffled data (5 consecutive blocks), averaging 4-8 seed runs (`solution-porto-seguro-3rd#validation-01`).

No shared split, seed, or metric configuration exists between these reports, so their CV values must not be ranked against each other. The leakage boundary that mattered most in the documented attempts is target-derived features: Kele (second-place team) reported that after adding a target encoder, "the local CV did not work at all" because it induced overfitting (`solution-porto-seguro-2nd#unsuccessful-01`).

The dedicated [metric difference anchoring practice](/practices/metric-difference-anchoring/) turns this comparison into a transferable method: read the metric's reward shape first, anchor every difference to a no-skill reference and the fold-to-fold spread of repeated runs on frozen folds, and treat a difference as established only when it exceeds both.

## Decisive techniques and evidence

- **`calc` feature removal.** Present in all three reviewed reports as a deliberate step [claim:calc-features-01]. No isolated ablation is published, so the gain is unmeasured here; treat it as a documented consensus ingredient, not a verified improvement.
- **Simple averaging over nonlinear stacking.** First place: "Nonlinear stacking failed, simple averaging works best (all weights=1)" and xgboost added nothing to the final blend. Second place: nonlinear stacking tried "without success"; weighted-average CV selection. Third place: simple 1+1 average, no stacking documented. This is editorial synthesis across the three reports [claim:lesson-averaging-01], bounded by Kele's counterexample of a successful heterogeneous stack at private 0.292.
- **Denoising autoencoder representation (first place).** Swap-noise DAEs trained on train+test features fed hidden activations to the supervised networks; the author's control experiment suggests removing test features weakened one model's CV (0.2890 vs the with-test run) and public score. Transductive and rules-sensitive; not reproduced.
- **Embeddings and interaction/count features (second place).** The writeup describes embedding dimension 4 with dropout 0.25 and a 512/64 relu network; the released kernel instead uses embedding dimension 6, PReLU/BatchNorm, dropout 0.75/0.5, and imports a missing `util` module. The discrepancy is preserved, not resolved.
- **Regularization-first design (third place).** 2%-nonzero first-layer weights, heavy dropout, and a greedily pruned feature list; the author reports a single-layer variant performed nearly as well.

## Unsuccessful approaches

Documented attempts that did not work: first place — GANs (weak CV, low 0.28x), upsampling, deeper/wider autoencoders, KNN (raw and on DAE features), nonlinear stacking, PCA, factor models, and xgboost in the final blend; bagging helped only marginally. Second place — nonlinear stacking team-wide ("without success"), and a target encoder that broke local CV ("the local CV did not work at all"). Third place — feature interactions and target encoding "didn't work", and CatBoost "couldn't scrape anything from categorical features". These are author-reported negatives without published ablation tables; other participants reported success with some of the same methods.

## Compute and reproduction

First place: single GTX 1080 Ti for all neural-net work, models runnable on a 32GB RAM machine with data swapping; total experimentation cost deliberately unquantified; no code published (only a console log attached). Second place: hardware unknown; the NN and LightGBM Kaggle kernels and a GitHub repository are linked, the kernel is not self-contained (missing `util` module and precomputed pickle inputs), and nothing was executed. Third place: hardware, code, and component scores all unknown. No reproduction of any system was attempted for this guide.

## Bounded lesson

The bounded lesson supported by the reviewed sources: on this dataset, two of the three top teams that tried nonlinear stacking abandoned it for simple or weighted averaging [claim:lesson-averaging-01]. The lesson applies to ensembling decisions on large, anonymized, ordering-metric tabular problems where component CVs are unstable; it does not establish that stacking fails in general — Kele's heterogeneous stack reached private 0.292, and no shared validation exists to compare the options fairly.

## Suggested first experiment

Run one LightGBM on raw features and one with `calc` removed plus `cat` one-hot encoded, on a single frozen stratified 5-fold split (fixed seed), and report per-fold Normalized Gini with fold variance [claim:experiment-01]. If the fold-level difference is smaller than fold-to-fold noise, stop and report that the ingredient is not isolated by this design. This design does not predict the winning score and is not a reproduction.

## Transferable lessons and limits

- `calc` removal is competition-specific evidence; transfer it as a hypothesis to test on your own split, not as a measured gain.
- "Averaging beat stacking here" is conditioned on these authors' configurations; test it on your frozen folds before trusting it.
- Transductive autoencoders (train+test) require a rules check before any reuse; the reviewed authors did not analyze the rules status of that choice.
- Disagreements between a writeup and released code (second place) are a reminder to pin code revisions and prefer the artifact that is actually runnable.

## Sources, gaps, and corrections

Registered sources (IDs in frontmatter `source_ids`):

- `source-porto-seguro-official` — official overview (task, metric, prizes, timeline, participation), accessed 2026-12-04 via the r.jina.ai rendering proxy because the page is JS-rendered.
- `source-porto-seguro-data` — official data description tab, same access method.
- `source-porto-seguro-rules` — official rules (submission limits; non-Kaggle data clause; private-leaderboard finality).
- `source-porto-seguro-leaderboard` — official leaderboard; rendered captures began at rank 2, so the rank-1 row is a documented gap.
- `source-porto-seguro-1st` — Michael Jahrer's first-place writeup (original thread discussion/44629), inspected.
- `source-porto-seguro-2nd` — 三个臭皮匠 second-place writeup (authors Little Boat/xiaozhouwang, qianqian, Kele), inspected.
- `source-porto-seguro-3rd` — utility's third-place writeup, inspected.
- `source-porto-seguro-2nd-code` — xiaozhouwang's released NN kernel, inspected as text; not executed.
- `source-porto-seguro-2nd-repo` — GitHub repository landing page confirmed; files not reviewed (content_reviewed: false; registered as a gap, not evidence).
- `source-porto-seguro-discovery` — EliotAndres/kaggle-past-solutions discovery lead; used only to locate writeups, not as claim evidence.

Contradictions retained: the second-place writeup versus kernel NN configuration mismatch; the second-place component scores (0.29008/0.29124) versus the team's official final (0.29413). Material corrections: none after review. Review status: this guide passed independent exact-head review of head `87bb60f` on 2026-12-04 (verdict APPROVE; three blocking evidence-attribution findings resolved and re-verified against live sources; non-blocking notes 4-5 applied, notes 6-7 deliberately deferred with rationale in PR #109). `reviewed_by`/`reviewed_at` record that independent reviewer subagent, per project review semantics; the policy-named Claude Sonnet high-effort reviewer was unavailable on this host, and the deviation is recorded in the review report and PR #109. The drafting agent (author-porto) extracted the evidence on 2026-12-04 and never recorded itself as reviewer. The editorial queue CSV row for 7082 carries the same reviewer and date.

## Unresolved questions

- What exact ensemble and final selection produced the first-place official private score, given the rank-1 leaderboard row was not captured?
- Do the second-place team's final 0.29413 and the released component kernels (0.29008/0.29124) differ because of a combination step that was never documented?
- What is the positive-class rate (frac_pos) of this dataset, and does it materially change Gini interpretation?
- Which of the documented negatives (stacking, target encoding, interactions) would survive a controlled fixed-split ablation?
- Would the first-place transductive autoencoder be permissible under the competition's non-Kaggle-data clause as written?