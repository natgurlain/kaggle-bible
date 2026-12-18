---
schema_version: 1
id: practice-fold-scheme-comparability
slug: fold-scheme-comparability
status: published
title: "Compare solution scores only within a shared evaluation basis"
summary: "How to decide which reported scores of two solutions or experiments can be ranked against each other when their fold schemes, aggregations and evaluation windows disagree, worked through the LMSYS Chatbot Arena top-two pair and the LLM Detect AI Generated Text track-and-split comparability record."
reviewed_by: review-lmsys-practice subagent qwen4-35b-a3b (policy-named Claude Sonnet unavailable)
reviewed_at: '2026-12-06'
topic: validation
evidence_scope: recurring
modalities:
  - text
tasks:
  - multiclass-classification
dataset_characteristics:
  - grouped-entities
techniques:
  - stratified-cross-validation
evidence_claim_refs:
  - "competition-lmsys-chatbot-arena#validation-compare-01"
  - "competition-lmsys-chatbot-arena#score-context-01"
  - "competition-lmsys-chatbot-arena#leak-01"
  - "competition-lmsys-chatbot-arena#compute-01"
  - "competition-lmsys-chatbot-arena#limits-01"
  - "competition-lmsys-chatbot-arena#gaps-01"
  - "solution-lmsys-1st#validation-01"
  - "solution-lmsys-1st#cv-lb-01"
  - "solution-lmsys-1st#resources-training-01"
  - "solution-lmsys-2nd#validation-01"
  - "solution-lmsys-2nd#results-01"
  - "solution-lmsys-2nd#swap-01"
  - "solution-lmsys-2nd#resources-training-01"
  - "competition-llm-detect-ai-generated-text#score-comparability-01"
  - "competition-llm-detect-ai-generated-text#prompt-structure-01"
  - "competition-llm-detect-ai-generated-text#gaps-01"
source_ids:
  - source-lmsys-official
  - source-lmsys-data
  - source-lmsys-leaderboard
  - source-lmsys-leak-followup
  - source-lmsys-1st
  - source-lmsys-1st-code
  - source-lmsys-2nd
  - source-lmsys-2nd-code
  - source-llmdetect-official-leaderboard
  - source-llmdetect-2nd-writeup
  - source-llmdetect-2nd-dataset
  - source-llmdetect-efficiency-writeup
  - source-llmdetect-persuade-thread
  - source-llmdetect-official-data
claims:
  - id: recommendation-01
    statement: "Recover each solution's or experiment's evaluation recipe before ranking its scores: fold scheme, grouping column, seed count, aggregation, dev-side filtering and evaluation window; rank scores only within one shared recipe and keep scores from other recipes as separately labelled rows."
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - "solution-lmsys-1st#validation-01"
      - "solution-lmsys-2nd#validation-01"
      - "competition-lmsys-chatbot-arena#validation-compare-01"
      - "competition-lmsys-chatbot-arena#gaps-01"
      - "competition-llm-detect-ai-generated-text#score-comparability-01"
    reproduction_ids: []
    conditions: The sources document their fold assignment in code or write-up and state the metric for each reported score; the comparison is about solutions or experiments the reader may otherwise be tempted to rank.
    limitations: The LMSYS pair shows two top solutions reporting validation on different fold schemes, and the LLM Detect record shows scores comparable only within a track and split, but no cited source in either competition measures how much a basis difference changes a model ranking; prompt-repetition frequency in train.csv was not measured, and the recipe audit does not say which scheme is correct for a given prediction boundary.
  - id: recommendation-02
    statement: "Record the evaluation window and its timing label next to every score, and treat scores measured on different evaluation data, such as before and after an announced test-set replacement, as incomparable rather than as a trend."
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - "competition-lmsys-chatbot-arena#leak-01"
      - "competition-lmsys-chatbot-arena#score-context-01"
      - "solution-lmsys-1st#cv-lb-01"
      - "solution-lmsys-2nd#results-01"
      - "competition-llm-detect-ai-generated-text#score-comparability-01"
      - "competition-llm-detect-ai-generated-text#prompt-structure-01"
    reproduction_ids: []
    conditions: The competition history states a test-set change, a score's measurement window is ambiguous, the authors label their windows (for example "old LB"), or public and private evaluation data are split by prompt or track.
    limitations: The inspected sources do not confirm the announced replacement was completed, the first-place public score's timing relative to it is presumed rather than stated, and the cause of the public-to-private gap is unknown to the sources; for LLM Detect the prompt-split public/private design is documented and public-LB positions mislead, but the full extent of public/private movement is not documented beyond the cited cases.
  - id: recommendation-03
    statement: "Compare resource scope by stage: record training hardware and inference hardware separately, and never read a submission-time inference limit as the solution's compute cost or total budget."
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - "competition-lmsys-chatbot-arena#compute-01"
      - "solution-lmsys-1st#resources-training-01"
      - "solution-lmsys-2nd#resources-training-01"
      - "competition-lmsys-chatbot-arena#limits-01"
    reproduction_ids: []
    conditions: The sources state training and inference hardware, or state either as unknown, and the reader is judging whether a solution's cost fits their own budget.
    limitations: Neither team reports total GPU hours, cost or run counts, so the LMSYS records bound the shape of the compute comparison but not its total; the submission limit describes one inference configuration, not the training pipeline.
---

# Compare solution scores only within a shared evaluation basis

## Decision

Decide whether two solution write-ups, or two of your own experiments, can be ranked against each other before you rank them. The proposed recommendation: recover each side's evaluation basis first — fold scheme, grouping, aggregation and evaluation window — and treat scores as comparable only within one shared basis. Two headline LMSYS numbers can differ by protocol rather than by model quality, and a public-versus-private gap can reflect different test data rather than overfitting. The LLM Detect evidence map applies the same rule across tracks and prompt-split public/private data: scores are comparable only within a track and split, and public-LB positions mislead when the test data behind them differs. [claim:recommendation-01] [claim:recommendation-02]

## Use when

- You are about to say "solution A beats solution B" from reported validation or leaderboard scores, and the two reports do not describe the same folds, aggregation or evaluation data.
- The sources use different splitters — for example label-stratified folds versus folds grouped by a repeated prediction unit — or report a single holdout versus a fold average.
- The competition changed its test data mid-run, or a score's measurement window is unlabeled, so scores may come from different evaluation sets.
- You are reading scores across tracks or evaluation splits of the same competition — for example LLM Detect's runtime-weighted efficiency track versus its main track, or its prompt-split public versus private data — and a rank or score difference is being read as a model-quality difference.
- You are about to compare compute budgets and one side's submission-time limit is being read as its training cost. [claim:recommendation-03]

## Avoid or adapt when

- If all scores already come from one frozen recipe on one evaluation window, a direct comparison is legitimate; do not run this audit as an obstacle.
- In the LMSYS setting — two top solutions of one competition reporting validation on different fold schemes — the audit decides comparability, not correctness: it does not say which scheme is correct for a given prediction boundary; that is the job of the companion record `practice-validation-checks`, and comparability is downstream of that design decision. Grouped folds can shrink the effective sample when the grouping column is noisy, so a recipe audit may motivate redesign rather than comparison.
- In the LLM Detect setting — scores spanning tracks and prompt-split public/private test data — do not rank across tracks or splits at all: the efficiency track is ranked by a separate minimized runtime-weighted metric, and public-LB positions mislead because the public and private test data are split by prompt; compare only within a track and split, and rely on private values with documented validation protocols. The documented cases are LLMLab's 1st-public-9th-private write-up, the 2nd-place author's tfidf blend being best on public but lower on private, and the efficiency team's public gain with private degradation. [Score comparability](/competitions/llm-detect-ai-generated-text/#evidence-score-comparability-01)
- Do not treat a nominal recipe match as a fair comparison when budgets differ qualitatively — the companion record `practice-model-comparison` covers that case, including its pretrained-versus-linear "one epoch" example.
- Mark all such redesign motives as hypotheses unless a source measures them.

## Procedure

1. Extract each source's evaluation recipe from the pinned code or write-up, not from prose summaries: splitter class and parameters (the LMSYS first place uses StratifiedKFold on the three-way label with random_state=2025; the second place uses StratifiedGroupKFold with random_state=0), the grouping column, the fold count, which rows form the dev side, and what is filtered out of the dev side.
2. Record augmentation and data-assembly rules that interact with folds: the LMSYS first place keeps response-swapped copies in their source row's fold, evaluates dev folds on unswapped rows only, and adds external rows to the training side only; the second place keeps external and pseudo-labelled rows training-only.
3. Extract each score's evaluation window: which test or holdout data it was measured on, when, and any host-announced change to that data. The LMSYS second place labels its pre-replacement public scores "old LB"; the first place does not state its public-score timing.
4. Build one comparison table: a row per score with columns for recipe, window, aggregation, metric and configuration, and leave every unstated cell explicit rather than filling it with an estimate.
5. Group rows by shared recipe plus window. Rank only inside groups. Never average or difference scores from different groups; incompatible results stay separately labelled.
6. Record resource scope per stage beside the table: training hardware per team, inference hardware, and totals that are unknown rather than zero.
7. If the decision genuinely needs a shared-basis number, plan a recomputation: freeze the recipe that matches the prediction boundary (per `practice-validation-checks`), run both systems or a common proxy on it, and report per-fold results. Label the recomputation as a proposed experiment until it is measured.

<figure style="margin: 1.5rem 0;">
  <svg role="img" aria-label="Comparison diagram showing when two scores are directly rankable on identical fold IDs and evaluation windows versus incomparable when split or window definitions differ" viewBox="0 0 820 245" style="width:100%;height:auto;display:block;color:currentColor">
    <rect x="8" y="8" width="804" height="229" rx="12" fill="currentColor" fill-opacity="0.03" stroke="currentColor" stroke-opacity="0.16" stroke-width="1" />
    <text x="28" y="36" font-size="14" font-weight="700" fill="currentColor">Rank scores only inside a shared evaluation basis</text>
    <text x="28" y="54" font-size="11" fill="currentColor" fill-opacity="0.68">Fold IDs, grouping rule, aggregation, and evaluation window must all match before subtracting two scores</text>
    <!-- Left Panel: Comparable -->
    <rect x="28" y="72" width="372" height="146" rx="8" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-opacity="0.32" stroke-width="1.2" />
    <text x="46" y="96" font-size="12" font-weight="700" fill="currentColor">COMPARABLE — identical basis</text>
    <rect x="46" y="108" width="336" height="30" rx="5" fill="currentColor" fill-opacity="0.07" stroke="currentColor" stroke-opacity="0.2" stroke-width="1" />
    <text x="58" y="127" font-size="11" fill="currentColor">Model A | fold hash f9a2... | window W1 | mean 5-fold</text>
    <rect x="46" y="144" width="336" height="30" rx="5" fill="currentColor" fill-opacity="0.07" stroke="currentColor" stroke-opacity="0.2" stroke-width="1" />
    <text x="58" y="163" font-size="11" fill="currentColor">Model B | fold hash f9a2... | window W1 | mean 5-fold</text>
    <text x="46" y="201" font-size="11" font-weight="600" fill="currentColor">Direct delta &amp; ranking allowed</text>
    <!-- Right Panel: Incomparable -->
    <rect x="420" y="72" width="372" height="146" rx="8" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-opacity="0.26" stroke-width="1.2" stroke-dasharray="5 3" />
    <text x="438" y="96" font-size="12" font-weight="700" fill="currentColor" fill-opacity="0.85">INCOMPARABLE — basis differs</text>
    <rect x="438" y="108" width="336" height="30" rx="5" fill="currentColor" fill-opacity="0.05" stroke="currentColor" stroke-opacity="0.22" stroke-width="1" />
    <text x="450" y="127" font-size="11" fill="currentColor">Sol A | StratifiedKFold (5f) | window W1 (old LB)</text>
    <rect x="438" y="144" width="336" height="30" rx="5" fill="currentColor" fill-opacity="0.05" stroke="currentColor" stroke-opacity="0.22" stroke-width="1" />
    <text x="450" y="163" font-size="11" fill="currentColor">Sol B | Grouped 20% holdout | window W2 (new)</text>
    <text x="438" y="201" font-size="11" font-weight="600" fill="currentColor" fill-opacity="0.72">Keep as separately labelled rows (do not rank)</text>
  </svg>
  <figcaption style="font-size:0.85rem;opacity:0.78;margin-top:0.5rem;">Editorial reference diagram showing the shared-basis check before comparing two scores. A matching fold fingerprint verifies that every row landed in the same fold across runs.</figcaption>
</figure>

**Editorial reference pattern (not a competition reproduction):**

```python
import hashlib
import json


def fold_fingerprint(row_ids, fold_ids):
    """Return a deterministic SHA-256 hash over canonical sorted (row_id, fold_id) pairs."""
    pairs = sorted((str(r), int(f)) for r, f in zip(row_ids, fold_ids, strict=True))
    payload = json.dumps(pairs, separators=(",", ":")).encode("utf-8")
    return hashlib.sha256(payload).hexdigest()


def check_comparable_basis(run_a, run_b):
    """Raise ValueError unless two runs share exact non-empty folds, metric, and window."""
    mismatches = []
    for key in ("fold_hash", "metric", "aggregation", "eval_window"):
        val_a = run_a.get(key)
        val_b = run_b.get(key)
        if val_a in (None, "") or val_b in (None, ""):
            mismatches.append(f"{key}: missing/empty ({val_a!r}, {val_b!r})")
        elif val_a != val_b:
            mismatches.append(f"{key}: {val_a!r} != {val_b!r}")
    if mismatches:
        raise ValueError("Incomparable evaluation basis: " + "; ".join(mismatches))
    return True
```

## Diagnostics and success criteria

Check fold boundaries in code, not in prose: does the splitter group the prediction unit? Do augmented copies stay with their source row? Are external rows kept out of the dev side? Check aggregation: a single-holdout number is not a fold average, and a dispersion or stability claim needs fold-level values. Check window labels: an unlabeled measurement time is a recorded gap, not a fact to assume. The comparison succeeds when every ranked row shares recipe and window and every excluded row states why. If the two recipes cannot be reconciled, the honest result is "not comparable from these sources" — which is exactly what the [LMSYS full guide](/competitions/lmsys-chatbot-arena/#validation-strategy) concludes for its top two. Stop and redesign when a source's recipe is unknown rather than different; an unknown recipe supports no comparative claim at all. There is no universal threshold in these sources for how large a protocol difference must be before scores are incomparable.

## Competition evidence and disagreements

The LMSYS Chatbot Arena top-two pair is the worked case, and every number below is source-reported at the pinned commits unless labelled editorial inference. [LMSYS full guide](/competitions/lmsys-chatbot-arena/)

The first-place team fine-tuned Llama3-70B and Qwen2-72B teachers on five label-stratified folds and distilled them into a LoRA-tuned Gemma2-9B. Its pinned preparation code applies no prompt grouping, so repeated prompts could fall into both training and dev folds; the recorded limitation is that the code alone does not show whether this affected the reported CV. [First-place fold scheme](/competitions/lmsys-chatbot-arena/#evidence-solution-lmsys-1st-validation-01) The same author reports per-fold CV log loss for both teachers and the student, and a public leaderboard score of 0.882 without TTA / 0.876 with it, measured under an unlabeled timing presumed to be before the announced replacement. [First-place scores](/competitions/lmsys-chatbot-arena/#evidence-solution-lmsys-1st-cv-lb-01)

The second-place team fully fine-tuned Gemma2 and Llama3-based reward models and submitted a two-model ensemble. Its pinned fold script groups folds by exact prompt text (StratifiedGroupKFold, random_state=0) and reports a single 20% holdout rather than a five-fold average; exact-text grouping does not group near-duplicate prompts. [Second-place fold scheme](/competitions/lmsys-chatbot-arena/#evidence-solution-lmsys-2nd-validation-01) Its validation numbers (stage-1 ensemble 0.876; stage-3 0.876–0.877 with components 0.884 and 0.890) and its "old LB" public label come from that one holdout and a pre-replacement window. [Second-place scores](/competitions/lmsys-chatbot-arena/#evidence-solution-lmsys-2nd-results-01)

Because the two fold schemes differ, the guide records as editorial inference that their CV log-loss values are not directly comparable; how prompt repetition frequency would change that judgment is unmeasured. [Validation comparison](/competitions/lmsys-chatbot-arena/#evidence-validation-compare-01) The evaluation windows also disagree: the host reported a test-label leak through public leaderboard-analysis data, announced replacing the private test data and rerunning submissions, and the final private scores (0.96898 first, 0.97425 second) probably come from the replacement data, so the jump from about 0.87 to about 0.97 cannot be read as overfitting and its cause is unknown; completion of the replacement is not directly confirmed. [Leak announcement](/competitions/lmsys-chatbot-arena/#evidence-leak-01) [Score context](/competitions/lmsys-chatbot-arena/#evidence-score-context-01)

The compute comparison has the same shape mismatch: both teams submitted 8B–9B models under the 2×T4 / 9-hour inference limit, but trained on multi-GPU A100 80GB machines — eight for the first team's teacher fine-tunes, four for the second team's final experiments — and neither reports total GPU hours or cost. [Compute shape](/competitions/lmsys-chatbot-arena/#evidence-compute-01) [First-place training resources](/competitions/lmsys-chatbot-arena/#evidence-solution-lmsys-1st-resources-training-01) [Second-place training resources](/competitions/lmsys-chatbot-arena/#evidence-solution-lmsys-2nd-resources-training-01)

The pair also shows the ceiling on what these sources can decide: no source isolates the gain of its headline technique (first-place distillation and adapter averaging, second-place pseudo-labelling and blending), and the one near-isolated comparison — the second team's paired-swap versus random-swap control, 0.003 log loss for gemma-2-9b on one model on presumably its 20% holdout with random swapping as baseline — still inherits the single-holdout aggregation limit and reports no run counts behind its "stable" claim. [Gaps](/competitions/lmsys-chatbot-arena/#evidence-gaps-01) [Paired-swap comparison](/competitions/lmsys-chatbot-arena/#evidence-solution-lmsys-2nd-swap-01) The guide's transfer limits state that the numbers transfer procedurally rather than numerically, including the audit of grouping validation folds by prediction unit. [Transfer limits](/competitions/lmsys-chatbot-arena/#evidence-limits-01)

The LLM Detect AI Generated Text evidence map supplies the second competition. Its score-comparability record states that scores are comparable only within a track and split: the top main-track private scores are very tight (0.987824, 0.983412, 0.974994 — a ~0.013 podium spread), public-LB positions mislead because the public and private test data are split by prompt, and the efficiency track is ranked by a separate minimized runtime-weighted metric so its scores and ranks are not comparable to main-track ranks. Its prompt-structure record is source-reported: the hosts never revealed the test generative models, and the 2nd-place author's presentation states that the private and public test data are split by prompt. [Score comparability](/competitions/llm-detect-ai-generated-text/#evidence-score-comparability-01) [Prompt structure](/competitions/llm-detect-ai-generated-text/#evidence-prompt-structure-01)

The two settings share one boundary rule but diverge in where the evaluation basis splits: LMSYS diverges within one competition's top solutions (fold scheme and a replacement evaluation window), while LLM Detect diverges across tracks and public/private splits of the same competition. No cited source in either competition measures how much a basis difference changes a model ranking. The LLM Detect gaps record additionally notes unreadable efficiency standings and pinned-notebook private scores that differ slightly from the leaderboard. [LLM Detect gaps](/competitions/llm-detect-ai-generated-text/#evidence-gaps-01)

## Cost and alternatives

The recipe audit itself costs reading time on pinned code and write-ups; no training or leaderboard access is needed, and no runtime measurement is implied. Shared-basis recomputation is the expensive alternative: both teams trained 8B–27B-class models on A100 80GB hardware with unknown total hours, so reproducing either system is out of scope for most readers. A smaller proxy — one small classifier evaluated under both fold schemes — can quantify how much the scheme moves one model's estimate, but it justifies no claim about which team's system is better. The cheapest honest outcome, and the one the guide itself adopts, is to accept "not comparable from these sources" and use each score only inside its own recipe.

## Next experiment

Bounded hypothesis: on data you are authorized to use and that contains repeated prediction units (for example prompt-like groups), one small open classifier under one fixed budget will produce a different log loss under label-stratified folds than under prediction-unit-grouped folds. Procedure: freeze one small model and one training budget; evaluate the same model on both fold assignments; report per-fold and aggregate log loss for each. Decision criterion: set the materiality threshold before running; if the two schemes disagree materially, any cross-solution comparison that ignores the scheme choice is suspect, and if they agree, the grouping worry is small for that dataset. This is a proposed experiment with no known expected result; it answers, for one model, the guide's unresolved question of whether prompt-grouped CV changes model rankings. See the [LMSYS full guide](/competitions/lmsys-chatbot-arena/) and the companion records `practice-validation-checks` and `practice-model-comparison`.

## Sources and review notes

Evidence is the LMSYS Chatbot Arena record — two primary write-ups, two pinned training repositories, the final leaderboard snapshot and the host leak follow-up post — plus the LLM Detect AI Generated Text evidence map's score-comparability, prompt-structure and gaps records, all registered and reviewed in the [LMSYS full guide](/competitions/lmsys-chatbot-arena/) and the [LLM Detect evidence map](/competitions/llm-detect-ai-generated-text/). No reproduction or measured scheme effect exists in the cited sources; the comparability judgment is editorial inference recorded in both guides, and the paired-swap number is an author report on one holdout. Evidence scope is recurring because the shared-evaluation-basis pattern is documented in two independent competitions: LMSYS's divergent fold schemes and replacement evaluation window, and LLM Detect's track-split leaderboards and prompt-split public/private test data. Reviewer and review date are recorded in the frontmatter.